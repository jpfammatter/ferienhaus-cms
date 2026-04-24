import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { z } from "zod"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { decryptCredentials, encryptCredentials, maskCredentials } from "@/lib/encryption"

const patchSchema = z.object({
  name: z.string().min(1).optional(),
  listingId: z.string().optional().nullable(),
  credentials: z.record(z.string(), z.string()).optional(),
  isActive: z.boolean().optional(),
  autoSync: z.boolean().optional(),
  syncIntervalMin: z.number().int().min(5).max(1440).optional(),
  syncContent: z.boolean().optional(),
  syncAvailability: z.boolean().optional(),
  syncPricing: z.boolean().optional(),
  syncBookings: z.boolean().optional(),
})

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const platform = await prisma.platform.findUnique({
    where: { id },
    include: { syncLogs: { orderBy: { createdAt: "desc" }, take: 50 } },
  })
  if (!platform) return NextResponse.json({ error: "Nicht gefunden" }, { status: 404 })

  return NextResponse.json({
    ...platform,
    credentials: maskCredentials(platform.credentials),
    credentialKeys: Object.keys((platform.credentials ?? {}) as Record<string, unknown>),
  })
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const parsed = patchSchema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { credentials, ...rest } = parsed.data
  const data: Record<string, unknown> = { ...rest }

  if (credentials) {
    const current = await prisma.platform.findUnique({ where: { id } })
    if (!current) return NextResponse.json({ error: "Nicht gefunden" }, { status: 404 })
    const existing = decryptCredentials(current.credentials)
    const merged = { ...existing, ...credentials }
    for (const [k, v] of Object.entries(credentials)) {
      if (v === "") delete merged[k]
    }
    data.credentials = encryptCredentials(merged)
  }

  const updated = await prisma.platform.update({ where: { id }, data })
  return NextResponse.json({ ...updated, credentials: maskCredentials(updated.credentials) })
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  await prisma.platform.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
