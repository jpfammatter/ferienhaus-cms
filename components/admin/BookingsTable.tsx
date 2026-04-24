"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { AlertTriangle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { Booking, Invoice } from "@prisma/client"

type BookingWithInvoices = Booking & { invoices: Invoice[] }

const statusLabels: Record<string, string> = {
  PENDING: "Ausstehend",
  CONFIRMED: "Bestätigt",
  CANCELLED: "Storniert",
  CONFLICT: "Konflikt",
}

const statusVariants: Record<string, "default" | "secondary" | "destructive"> = {
  PENDING: "secondary",
  CONFIRMED: "default",
  CANCELLED: "destructive",
  CONFLICT: "destructive",
}

export function BookingsTable({
  bookings,
  initialStatusFilter,
  initialPlatformFilter,
}: {
  bookings: BookingWithInvoices[]
  initialStatusFilter?: string
  initialPlatformFilter?: string
}) {
  const router = useRouter()
  const [filter, setFilter] = useState(initialStatusFilter ?? "ALL")
  const [platformFilter, setPlatformFilter] = useState(initialPlatformFilter ?? "ALL")
  const [selected, setSelected] = useState<BookingWithInvoices | null>(null)

  const platformOptions = Array.from(
    new Set(bookings.map((b) => b.platformName ?? "Direkt")),
  ).sort()

  const filtered = bookings.filter((b) => {
    if (filter !== "ALL" && b.status !== filter) return false
    if (platformFilter !== "ALL" && (b.platformName ?? "Direkt") !== platformFilter) return false
    return true
  })

  const confirmedBookings = bookings.filter((b) => b.status === "CONFIRMED")
  
  function checkOverlap(booking: BookingWithInvoices) {
    if (booking.status !== "PENDING") return false
    return confirmedBookings.some((cb) => {
      return booking.checkIn < cb.checkOut && booking.checkOut > cb.checkIn
    })
  }

  async function updateStatus(id: string, status: string) {
    const res = await fetch(`/api/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    })
    
    if (!res.ok) {
      const data = await res.json().catch(() => ({}))
      toast.error(data.error || "Fehler beim Aktualisieren des Status")
      return
    }
    
    toast.success("Status aktualisiert")
    router.refresh()
  }

  async function createInvoice(bookingId: string) {
    await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId }),
    })
    router.refresh()
  }

  return (
    <>
      <div className="mb-4 flex items-center gap-3 flex-wrap">
        <Select value={filter} onValueChange={(v) => { if (v !== null) setFilter(v) }}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Status filtern" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Alle</SelectItem>
            <SelectItem value="PENDING">Ausstehend</SelectItem>
            <SelectItem value="CONFIRMED">Bestätigt</SelectItem>
            <SelectItem value="CONFLICT">Konflikt</SelectItem>
            <SelectItem value="CANCELLED">Storniert</SelectItem>
          </SelectContent>
        </Select>
        <Select value={platformFilter} onValueChange={(v) => { if (v !== null) setPlatformFilter(v) }}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Plattform filtern" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">Alle Plattformen</SelectItem>
            {platformOptions.map((p) => (
              <SelectItem key={p} value={p}>{p}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">{filtered.length} Buchungen</span>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Quelle</TableHead>
              <TableHead>E-Mail</TableHead>
              <TableHead>Check-in</TableHead>
              <TableHead>Check-out</TableHead>
              <TableHead>Gäste</TableHead>
              <TableHead>Preis</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Aktionen</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((b) => (
              <TableRow key={b.id}>
                <TableCell className="font-medium">
                  {b.firstName} {b.lastName}
                </TableCell>
                <TableCell>
                  <span className="text-xs">
                    {b.platformName ?? "Direkt"}
                  </span>
                </TableCell>
                <TableCell>{b.email}</TableCell>
                <TableCell>{b.checkIn.toLocaleDateString("de-CH")}</TableCell>
                <TableCell>{b.checkOut.toLocaleDateString("de-CH")}</TableCell>
                <TableCell>{b.guests}</TableCell>
                <TableCell>CHF {b.totalPrice.toFixed(2)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Badge variant={statusVariants[b.status]}>
                      {statusLabels[b.status]}
                    </Badge>
                    {checkOverlap(b) && (
                      <span className="text-amber-500" title="Überschneidung mit bestätigter Buchung">
                        <AlertTriangle className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setSelected(b)}
                    >
                      Details
                    </Button>
                    {b.status === "PENDING" && (
                      <Button
                        size="sm"
                        disabled={checkOverlap(b)}
                        onClick={() => updateStatus(b.id, "CONFIRMED")}
                      >
                        Bestätigen
                      </Button>
                    )}
                    {b.status !== "CANCELLED" && (
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => updateStatus(b.id, "CANCELLED")}
                      >
                        Stornieren
                      </Button>
                    )}
                    {b.invoices.length === 0 && b.status === "CONFIRMED" && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => createInvoice(b.id)}
                      >
                        Rechnung
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="text-center text-muted-foreground py-8">
                  Keine Buchungen gefunden
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Buchung: {selected?.firstName} {selected?.lastName}
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              {checkOverlap(selected) && (
                <div className="bg-amber-50 border border-amber-200 text-amber-800 p-3 rounded-md mb-4 flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
                  <p>
                    <strong>Achtung:</strong> Diese Anfrage überschneidet sich mit einer bereits bestätigten Buchung. 
                    Eine Bestätigung ist nicht möglich.
                  </p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <span className="text-muted-foreground">E-Mail</span>
                <span>{selected.email}</span>
                <span className="text-muted-foreground">Telefon</span>
                <span>{selected.phone ?? "–"}</span>
                <span className="text-muted-foreground">Check-in</span>
                <span>{selected.checkIn.toLocaleDateString("de-CH")}</span>
                <span className="text-muted-foreground">Check-out</span>
                <span>{selected.checkOut.toLocaleDateString("de-CH")}</span>
                <span className="text-muted-foreground">Gäste</span>
                <span>{selected.guests}</span>
                <span className="text-muted-foreground">Gesamtpreis</span>
                <span>CHF {selected.totalPrice.toFixed(2)}</span>
                <span className="text-muted-foreground">Status</span>
                <Badge variant={statusVariants[selected.status]}>
                  {statusLabels[selected.status]}
                </Badge>
              </div>
              {selected.message && (
                <div>
                  <p className="text-muted-foreground mb-1">Nachricht</p>
                  <p className="bg-muted rounded p-2">{selected.message}</p>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
