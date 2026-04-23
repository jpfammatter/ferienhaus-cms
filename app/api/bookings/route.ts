import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getSettings } from "@/lib/settings"
import { validateBookingDates } from "@/lib/bookingRules"
import { z } from "zod"

const bookingSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().optional(),
  checkIn: z.string(),
  checkOut: z.string(),
  guests: z.number().int().min(1),
  totalPrice: z.number().min(0),
  message: z.string().optional(),
})

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const bookings = await prisma.booking.findMany({
    orderBy: { createdAt: "desc" },
    include: { invoices: true },
  })

  return NextResponse.json(bookings)
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = bookingSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  const checkInDate = new Date(parsed.data.checkIn)
  const checkOutDate = new Date(parsed.data.checkOut)

  if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
    return NextResponse.json({ error: "Ungültige Datumsangabe" }, { status: 400 })
  }

  const settings = await getSettings()
  const ruleError = validateBookingDates(checkInDate, checkOutDate, {
    mode: settings.bookingMode,
    weeklyCheckInDay: settings.weeklyCheckInDay,
    minNights: settings.minNights,
  })
  if (ruleError) {
    return NextResponse.json({ error: ruleError }, { status: 400 })
  }

  const overlapping = await prisma.booking.findFirst({
    where: {
      status: "CONFIRMED",
      AND: [
        { checkIn: { lt: checkOutDate } },
        { checkOut: { gt: checkInDate } },
      ],
    },
  })

  if (overlapping) {
    return NextResponse.json(
      { error: "In diesem Zeitraum gibt es bereits eine bestätigte Buchung." },
      { status: 409 }
    )
  }

  const booking = await prisma.booking.create({
    data: {
      ...parsed.data,
      checkIn: checkInDate,
      checkOut: checkOutDate,
    },
  })

  // E-Mail via Resend (optional, nur wenn RESEND_API_KEY gesetzt)
  if (process.env.RESEND_API_KEY) {
    const { Resend } = await import("resend")
    const resend = new Resend(process.env.RESEND_API_KEY)
    await resend.emails.send({
      from: "noreply@ferienhaus.de",
      to: process.env.ADMIN_EMAIL ?? "admin@ferienhaus.de",
      subject: `Neue Buchungsanfrage von ${booking.firstName} ${booking.lastName}`,
      html: `<p>Neue Anfrage eingegangen für ${booking.checkIn.toLocaleDateString("de")} – ${booking.checkOut.toLocaleDateString("de")}.</p>`,
    })
  }

  return NextResponse.json(booking, { status: 201 })
}
