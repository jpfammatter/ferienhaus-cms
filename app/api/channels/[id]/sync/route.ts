import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getAdapter } from "@/lib/channels"

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const channel = await prisma.channelConfig.findUnique({ where: { id } })
  if (!channel) return NextResponse.json({ error: "Channel nicht gefunden" }, { status: 404 })
  if (!channel.enabled) return NextResponse.json({ error: "Channel ist deaktiviert" }, { status: 400 })

  const adapter = getAdapter(channel.source)
  if (!adapter) {
    const message = `Für ${channel.source} ist noch kein Adapter verbunden. Adapter in lib/channels/ hinterlegen und via registerAdapter() registrieren.`
    await prisma.channelConfig.update({
      where: { id },
      data: { lastError: message, lastSyncAt: new Date() },
    })
    return NextResponse.json({ error: message, imported: 0 }, { status: 501 })
  }

  try {
    const external = await adapter.fetchBookings(channel)
    let imported = 0
    let skipped = 0

    for (const b of external) {
      const existing = await prisma.booking.findFirst({
        where: { channelId: channel.id, externalId: b.externalId },
      })
      if (existing) { skipped++; continue }

      await prisma.booking.create({
        data: {
          firstName: b.firstName,
          lastName: b.lastName,
          email: b.email,
          phone: b.phone,
          checkIn: b.checkIn,
          checkOut: b.checkOut,
          guests: b.guests,
          totalPrice: b.totalPrice,
          message: b.message,
          status: b.status ?? "CONFIRMED",
          source: channel.source,
          externalId: b.externalId,
          channelId: channel.id,
        },
      })
      imported++
    }

    await prisma.channelConfig.update({
      where: { id },
      data: { lastSyncAt: new Date(), lastError: null },
    })

    return NextResponse.json({ imported, skipped, total: external.length })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    await prisma.channelConfig.update({
      where: { id },
      data: { lastError: message, lastSyncAt: new Date() },
    })
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
