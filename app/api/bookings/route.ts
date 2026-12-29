import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getSettings } from "@/lib/settings"
import { validateBookingDates } from "@/lib/bookingRules"
import { calculateTotalPrice } from "@/lib/pricing"
import { clientIp, rateLimit } from "@/lib/rateLimit"
import { z } from "zod"

const bookingSchema = z.object({
  firstName: z.string().trim().min(1).max(100),
  lastName: z.string().trim().min(1).max(100),
  email: z.string().email().max(191),
  phone: z.string().max(50).optional(),
  checkIn: z.string().max(40),
  checkOut: z.string().max(40),
  guests: z.number().int().min(1),
  message: z.string().max(5000).optional(),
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
  const ip = clientIp(req.headers.get("x-forwarded-for"))
  if (!rateLimit(`booking:${ip}`, 10, 60 * 60_000)) {
    return NextResponse.json({ error: "Zu viele Anfragen. Bitte versuchen Sie es später erneut." }, { status: 429 })
  }

  const body = await req.json().catch(() => null)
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
  if (parsed.data.guests > settings.maxGuests) {
    return NextResponse.json({ error: `Maximal ${settings.maxGuests} Gäste möglich` }, { status: 400 })
  }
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
      // Nie dem Preis aus dem Browser vertrauen, er landet auf der Rechnung
      totalPrice: calculateTotalPrice(checkInDate, checkOutDate, parsed.data.guests, settings),
    },
  })

  // E-Mail via Resend (optional). Ein Mailfehler darf die gespeicherte Anfrage nicht scheitern lassen.
  const mailTo = process.env.ADMIN_EMAIL || settings.contactEmail
  if (process.env.RESEND_API_KEY && process.env.MAIL_FROM && mailTo) {
    try {
      const { Resend } = await import("resend")
      const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
        from: process.env.MAIL_FROM,
        to: mailTo,
        subject: `Neue Buchungsanfrage von ${booking.firstName} ${booking.lastName}`.replace(/[\r\n]+/g, " "),
        html: `<p>Neue Anfrage eingegangen für ${booking.checkIn.toLocaleDateString("de")} – ${booking.checkOut.toLocaleDateString("de")}.</p>`,
      })
      if (error) console.error("Mailversand fehlgeschlagen:", error.message)
    } catch (err) {
      console.error("Mailversand fehlgeschlagen:", err)
    }
  }

  return NextResponse.json(booking, { status: 201 })
}
