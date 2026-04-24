import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"

const sourceEnum = z.enum([
  "DIRECT",
  "AIRBNB",
  "BOOKING",
  "VRBO",
  "SMOOBU",
  "HOSTAWAY",
  "HOSTEX",
  "LODGIFY",
  "OTHER",
])

const channelSchema = z.object({
  name: z.string().min(1),
  source: sourceEnum,
  apiKey: z.string().optional().nullable(),
  apiSecret: z.string().optional().nullable(),
  baseUrl: z.string().optional().nullable(),
  listingId: z.string().optional().nullable(),
  enabled: z.boolean().optional(),
})

function mask<T extends { apiKey: string | null; apiSecret: string | null }>(c: T) {
  return {
    ...c,
    apiKey: c.apiKey ? `${c.apiKey.slice(0, 4)}${"•".repeat(Math.max(0, c.apiKey.length - 4))}` : null,
    apiSecret: c.apiSecret ? "••••••••" : null,
  }
}

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const items = await prisma.channelConfig.findMany({ orderBy: { createdAt: "desc" } })
  return NextResponse.json(items.map(mask))
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const parsed = channelSchema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const created = await prisma.channelConfig.create({ data: parsed.data })
  return NextResponse.json(mask(created), { status: 201 })
}
