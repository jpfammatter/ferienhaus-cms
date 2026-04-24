"use client"

import { useState } from "react"
import { Calendar, dateFnsLocalizer, View } from "react-big-calendar"
import { format, parse, startOfWeek, getDay } from "date-fns"
import { de } from "date-fns/locale"
import "react-big-calendar/lib/css/react-big-calendar.css"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SOURCE_COLORS, SOURCE_LABELS } from "@/lib/channels"
import type { Booking } from "@prisma/client"

const locales = { de }
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales })

const statusColors: Record<string, string> = {
  PENDING: "#f59e0b",
  CONFIRMED: "#22c55e",
  CANCELLED: "#ef4444",
}

const statusLabels: Record<string, string> = {
  PENDING: "Ausstehend",
  CONFIRMED: "Bestätigt",
  CANCELLED: "Storniert",
}

export function BookingCalendar({ bookings }: { bookings: Booking[] }) {
  const [view, setView] = useState<View>("month")
  const [date, setDate] = useState<Date>(new Date())
  const [selected, setSelected] = useState<Booking | null>(null)

  const events = bookings.map((b) => {
    const prefix = b.source === "DIRECT" ? "" : `[${SOURCE_LABELS[b.source]}] `
    return {
      id: b.id,
      title: `${prefix}${b.firstName} ${b.lastName} (${b.guests} Gäste)`,
      start: new Date(b.checkIn),
      end: new Date(b.checkOut),
      resource: b,
    }
  })

  return (
    <>
      <div className="mb-4">
        <Tabs value={view} onValueChange={(v) => setView(v as View)}>
          <TabsList>
            <TabsTrigger value="month">Monat</TabsTrigger>
            <TabsTrigger value="week">Woche</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="bg-white rounded-lg border p-4" style={{ height: 600 }}>
        <Calendar
          localizer={localizer}
          events={events}
          view={view}
          onView={setView}
          date={date}
          onNavigate={setDate}
          culture="de"
          messages={{
            next: "Weiter",
            previous: "Zurück",
            today: "Heute",
            month: "Monat",
            week: "Woche",
            day: "Tag",
          }}
          eventPropGetter={(event) => {
            const b = event.resource as Booking
            const bg = b.status === "CANCELLED"
              ? statusColors.CANCELLED
              : b.status === "PENDING"
                ? statusColors.PENDING
                : SOURCE_COLORS[b.source] ?? statusColors.CONFIRMED
            return {
              style: {
                backgroundColor: bg,
                border: "none",
                borderRadius: "4px",
              },
            }
          }}
          onSelectEvent={(event) => setSelected(event.resource as Booking)}
        />
      </div>

      <div className="mt-4 flex gap-4 text-sm">
        <span className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full bg-yellow-400" />
          Ausstehend
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full bg-green-500" />
          Bestätigt
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full bg-red-500" />
          Storniert
        </span>
      </div>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selected?.firstName} {selected?.lastName}
            </DialogTitle>
          </DialogHeader>
          {selected && (
            <div className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <span className="text-muted-foreground">E-Mail</span>
                <span>{selected.email}</span>
                <span className="text-muted-foreground">Telefon</span>
                <span>{selected.phone ?? "–"}</span>
                <span className="text-muted-foreground">Check-in</span>
                <span>{new Date(selected.checkIn).toLocaleDateString("de-CH")}</span>
                <span className="text-muted-foreground">Check-out</span>
                <span>{new Date(selected.checkOut).toLocaleDateString("de-CH")}</span>
                <span className="text-muted-foreground">Gäste</span>
                <span>{selected.guests}</span>
                <span className="text-muted-foreground">Preis</span>
                <span>CHF {selected.totalPrice.toFixed(2)}</span>
                <span className="text-muted-foreground">Status</span>
                <Badge>{statusLabels[selected.status]}</Badge>
                <span className="text-muted-foreground">Quelle</span>
                <span className="flex items-center gap-2">
                  <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: SOURCE_COLORS[selected.source] }} />
                  {SOURCE_LABELS[selected.source]}
                </span>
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
