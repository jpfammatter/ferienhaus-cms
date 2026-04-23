import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const booking = await prisma.booking.findUnique({
    where: { id },
    include: { invoices: true },
  })

  if (!booking) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json(booking)
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const { status } = await req.json()

  const bookingToConfirm = await prisma.booking.findUnique({ where: { id } })
  if (!bookingToConfirm) return NextResponse.json({ error: "Not found" }, { status: 404 })

  if (status === "CONFIRMED") {
    const overlapping = await prisma.booking.findFirst({
      where: {
        id: { not: id },
        status: "CONFIRMED",
        AND: [
          { checkIn: { lt: bookingToConfirm.checkOut } },
          { checkOut: { gt: bookingToConfirm.checkIn } },
        ],
      },
    })

    if (overlapping) {
      return NextResponse.json(
        { error: "Diese Buchung überschneidet sich mit einer bereits bestätigten Buchung." },
        { status: 409 }
      )
    }
  }

  const booking = await prisma.booking.update({
    where: { id },
    data: { status },
  })

  return NextResponse.json(booking)
}
