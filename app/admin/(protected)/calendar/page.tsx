import { prisma } from "@/lib/prisma"
import { BookingCalendar } from "@/components/admin/BookingCalendar"

export default async function CalendarPage() {
  const bookings = await prisma.booking.findMany({
    orderBy: { checkIn: "asc" },
  })

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Kalender</h1>
      <BookingCalendar bookings={bookings} />
    </div>
  )
}
