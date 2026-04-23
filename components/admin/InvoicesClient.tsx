"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Download, FileText } from "lucide-react"
import type { Booking, Invoice } from "@prisma/client"

type InvoiceWithBooking = Invoice & { booking: Booking }

export function InvoicesClient({
  bookings,
  invoices,
}: {
  bookings: Booking[]
  invoices: InvoiceWithBooking[]
}) {
  const router = useRouter()
  const [selectedBookingId, setSelectedBookingId] = useState("")
  const [creating, setCreating] = useState(false)

  const bookingsWithoutInvoice = bookings.filter(
    (b) => !invoices.some((inv) => inv.bookingId === b.id)
  )

  async function createInvoice() {
    if (!selectedBookingId) return
    setCreating(true)
    await fetch("/api/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: selectedBookingId }),
    })
    setCreating(false)
    setSelectedBookingId("")
    router.refresh()
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>Neue Rechnung erstellen</CardTitle>
        </CardHeader>
        <CardContent className="flex gap-4 items-end">
          <div className="flex-1">
            <Select value={selectedBookingId} onValueChange={(v) => { if (v !== null) setSelectedBookingId(v) }}>
              <SelectTrigger>
                <SelectValue placeholder="Buchung auswählen..." />
              </SelectTrigger>
              <SelectContent>
                {bookingsWithoutInvoice.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.firstName} {b.lastName} –{" "}
                    {new Date(b.checkIn).toLocaleDateString("de-CH")} bis{" "}
                    {new Date(b.checkOut).toLocaleDateString("de-CH")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={createInvoice} disabled={!selectedBookingId || creating}>
            <FileText className="h-4 w-4 mr-2" />
            {creating ? "Erstelle..." : "Rechnung erstellen"}
          </Button>
        </CardContent>
      </Card>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Rechnungsnummer</TableHead>
              <TableHead>Gast</TableHead>
              <TableHead>Zeitraum</TableHead>
              <TableHead>Betrag</TableHead>
              <TableHead>Ausgestellt am</TableHead>
              <TableHead>PDF</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((inv) => (
              <TableRow key={inv.id}>
                <TableCell className="font-mono font-medium">{inv.invoiceNumber}</TableCell>
                <TableCell>
                  {inv.booking.firstName} {inv.booking.lastName}
                </TableCell>
                <TableCell>
                  {new Date(inv.booking.checkIn).toLocaleDateString("de-CH")} –{" "}
                  {new Date(inv.booking.checkOut).toLocaleDateString("de-CH")}
                </TableCell>
                <TableCell>CHF {inv.booking.totalPrice.toFixed(2)}</TableCell>
                <TableCell>{new Date(inv.issuedAt).toLocaleDateString("de-CH")}</TableCell>
                <TableCell>
                  <a
                    href={`/api/invoices/${inv.id}/pdf`}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded-lg border border-input px-2.5 py-1 text-sm font-medium hover:bg-muted transition-colors"
                  >
                    <Download className="h-4 w-4" />
                    PDF
                  </a>
                </TableCell>
              </TableRow>
            ))}
            {invoices.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                  Noch keine Rechnungen vorhanden
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
