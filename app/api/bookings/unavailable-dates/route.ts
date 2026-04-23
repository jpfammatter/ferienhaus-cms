import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET() {
  const bookings = await prisma.booking.findMany({
    where: {
      status: "CONFIRMED",
      checkOut: { gte: new Date() }, // Only fetch future or currently active bookings
    },
    select: {
      checkIn: true,
      checkOut: true,
    },
  })

  return NextResponse.json(bookings)
}
