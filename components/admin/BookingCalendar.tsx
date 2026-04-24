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
import type { Booking } from "@prisma/client"

const locales = { de }
const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales })

const statusColors: Record<string, string> = {
  PENDING: "#f59e0b",
  CONFIRMED: "#22c55e",
  CANCELLED: "#ef4444",
  CONFLICT: "#dc2626",
}

const statusLabels: Record<string, string> = {
  PENDING: "Ausstehend",
  CONFIRMED: "Bestätigt",
  CANCELLED: "Storniert",
  CONFLICT: "Konflikt",
}

export function BookingCalendar({ bookings }: { bookings: Booking[] }) {
  const [view, setView] = useState<View>("month")
  const [date, setDate] = useState<Date>(new Date())
  const [selected, setSelected] = useState<Booking | null>(null)

  const events = bookings.map((b) => {
    const prefix = b.platformName ? `[${b.platformName}] ` : ""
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
          eventPropGetter={(event) => ({
            style: {
              backgroundColor: statusColors[(event.resource as Booking).status] ?? "#6366f1",
              border: "none",
              borderRadius: "4px",
            },
          })}
          onSelectEvent={(event) => setSelected(event.resource as Booking)}
        />
      </div>

      <div className="mt-4 flex gap-4 text-sm flex-wrap">
        <span className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full" style={{ background: statusColors.PENDING }} />
          Ausstehend
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full" style={{ background: statusColors.CONFIRMED }} />
          Bestätigt
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full" style={{ background: statusColors.CONFLICT }} />
          Konflikt
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block w-3 h-3 rounded-full" style={{ background: statusColors.CANCELLED }} />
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
                <span>{selected.platformName ?? "Direkt"}</span>
                {selected.externalId && (
                  <>
                    <span className="text-muted-foreground">Externe ID</span>
                    <span className="font-mono text-xs">{selected.externalId}</span>
                  </>
                )}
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
