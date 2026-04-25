import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { getSettings } from "@/lib/settings"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BookOpen, CalendarDays, TrendingUp, AlertCircle, AlertTriangle } from "lucide-react"

export default async function AdminDashboard() {
  const settings = await getSettings()
  const now = new Date()
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1)
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0)

  const [totalBookings, monthBookings, pendingBookings, nextBooking, allConfirmed, conflictCount] =
    await Promise.all([
      prisma.booking.count(),
      prisma.booking.count({
        where: { createdAt: { gte: startOfMonth, lte: endOfMonth } },
      }),
      prisma.booking.count({ where: { status: "PENDING" } }),
      prisma.booking.findFirst({
        where: { checkIn: { gte: now }, status: "CONFIRMED" },
        orderBy: { checkIn: "asc" },
      }),
      prisma.booking.findMany({
        where: {
          status: "CONFIRMED",
          checkIn: { lte: endOfMonth },
          checkOut: { gte: startOfMonth },
        },
      }),
      prisma.booking.count({ where: { status: "CONFLICT" } }),
    ])

  // Auslastung: Tage mit bestätigten Buchungen im aktuellen Monat
  const daysInMonth = endOfMonth.getDate()
  const bookedDays = new Set<number>()
  for (const b of allConfirmed) {
    const start = b.checkIn < startOfMonth ? startOfMonth : b.checkIn
    const end = b.checkOut > endOfMonth ? endOfMonth : b.checkOut
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      bookedDays.add(d.getDate())
    }
  }
  const occupancy = Math.round((bookedDays.size / daysInMonth) * 100)

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>

      {settings.channelsEnabled && conflictCount > 0 && (
        <Link
          href="/admin/bookings?status=CONFLICT"
          className="mb-6 flex items-start gap-3 rounded-md border border-destructive/40 bg-destructive/10 p-4 text-destructive hover:bg-destructive/15 transition-colors"
        >
          <AlertTriangle className="h-5 w-5 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold">
              {conflictCount} Buchungskonflikt{conflictCount === 1 ? "" : "e"} gefunden — bitte prüfen
            </p>
            <p className="text-sm">
              Externe Buchung(en) überschneiden sich mit bereits bestehenden Zeiträumen. Entscheide manuell, welche Buchung gilt.
            </p>
          </div>
        </Link>
      )}

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Buchungen gesamt
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{totalBookings}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Buchungen diesen Monat
            </CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{monthBookings}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Auslastung (aktueller Monat)
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{occupancy}%</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Offene Anfragen
            </CardTitle>
            <AlertCircle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{pendingBookings}</div>
          </CardContent>
        </Card>
      </div>

      {nextBooking && (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="text-base">Nächste Buchung</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="font-medium">
              {nextBooking.firstName} {nextBooking.lastName}
            </p>
            <p className="text-sm text-muted-foreground">
              {nextBooking.checkIn.toLocaleDateString("de-CH")} –{" "}
              {nextBooking.checkOut.toLocaleDateString("de-CH")} · {nextBooking.guests}{" "}
              Gäste
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
