import { prisma } from "@/lib/prisma"
import { InvoicesClient } from "@/components/admin/InvoicesClient"

export default async function InvoicesPage() {
  const [bookings, invoices] = await Promise.all([
    prisma.booking.findMany({
      where: { status: "CONFIRMED" },
      orderBy: { checkIn: "desc" },
    }),
    prisma.invoice.findMany({
      orderBy: { issuedAt: "desc" },
      include: { booking: true },
    }),
  ])

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-8">Rechnungen</h1>
      <InvoicesClient bookings={bookings} invoices={invoices} />
    </div>
  )
}
