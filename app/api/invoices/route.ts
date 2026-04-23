import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { bookingId } = await req.json()

  // Nächste Rechnungsnummer ermitteln
  const count = await prisma.invoice.count()
  const year = new Date().getFullYear()
  const invoiceNumber = `RE-${year}-${String(count + 1).padStart(4, "0")}`

  const invoice = await prisma.invoice.create({
    data: { bookingId, invoiceNumber },
    include: { booking: true },
  })

  return NextResponse.json(invoice, { status: 201 })
}
