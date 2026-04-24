import { prisma } from "@/lib/prisma"
import { BookingsTable } from "@/components/admin/BookingsTable"

export default async function BookingsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; platform?: string }>
}) {
  const { status, platform } = await searchParams
  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    include: { invoices: true },
  })

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Buchungen</h1>
      <BookingsTable
        bookings={bookings}
        initialStatusFilter={status}
        initialPlatformFilter={platform}
      />
    </div>
  )
}
