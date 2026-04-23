import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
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
}).superRefine((data, ctx) => {
  const ci = new Date(data.checkIn)
  const co = new Date(data.checkOut)
  if (isNaN(ci.getTime())) {
    ctx.addIssue({ code: "custom", path: ["checkIn"], message: "Ungültiges Anreisedatum" })
    return
  }
  if (isNaN(co.getTime())) {
    ctx.addIssue({ code: "custom", path: ["checkOut"], message: "Ungültiges Abreisedatum" })
    return
  }
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (ci < today) {
    ctx.addIssue({ code: "custom", path: ["checkIn"], message: "Anreise darf nicht in der Vergangenheit liegen" })
  }
  if (co <= ci) {
    ctx.addIssue({ code: "custom", path: ["checkOut"], message: "Abreise muss nach der Anreise liegen" })
  }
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
