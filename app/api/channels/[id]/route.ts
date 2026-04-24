import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  apiKey: z.string().optional().nullable(),
  apiSecret: z.string().optional().nullable(),
  baseUrl: z.string().optional().nullable(),
  listingId: z.string().optional().nullable(),
  enabled: z.boolean().optional(),
})

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const parsed = updateSchema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const updated = await prisma.channelConfig.update({ where: { id }, data: parsed.data })
  return NextResponse.json({
    ...updated,
    apiKey: updated.apiKey ? `${updated.apiKey.slice(0, 4)}${"•".repeat(Math.max(0, updated.apiKey.length - 4))}` : null,
    apiSecret: updated.apiSecret ? "••••••••" : null,
  })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  await prisma.channelConfig.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
