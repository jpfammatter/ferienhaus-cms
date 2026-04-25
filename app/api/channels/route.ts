import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { z } from "zod"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { encryptCredentials, maskCredentials } from "@/lib/encryption"
import { getAdapter } from "@/lib/platform-adapters"
import { getSettings } from "@/lib/settings"

async function ensureEnabled() {
  const settings = await getSettings()
  return settings.channelsEnabled
}

const createSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).regex(/^[a-z0-9-]+$/, "Slug darf nur a-z, 0-9 und - enthalten"),
  listingId: z.string().optional().nullable(),
  credentials: z.record(z.string(), z.string()).optional().default({}),
  isActive: z.boolean().optional(),
  autoSync: z.boolean().optional(),
  syncIntervalMin: z.number().int().min(5).max(1440).optional(),
  syncContent: z.boolean().optional(),
  syncAvailability: z.boolean().optional(),
  syncPricing: z.boolean().optional(),
  syncBookings: z.boolean().optional(),
})

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (!(await ensureEnabled())) return NextResponse.json({ error: "Channels deaktiviert" }, { status: 403 })

  const items = await prisma.platform.findMany({ orderBy: { createdAt: "desc" } })
  return NextResponse.json(items.map((p) => ({ ...p, credentials: maskCredentials(p.credentials) })))
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (!(await ensureEnabled())) return NextResponse.json({ error: "Channels deaktiviert" }, { status: 403 })

  const parsed = createSchema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  if (!getAdapter(parsed.data.slug)) {
    return NextResponse.json(
      { error: `Kein Adapter für Slug "${parsed.data.slug}" registriert.` },
      { status: 400 },
    )
  }

  const { credentials, ...rest } = parsed.data
  const created = await prisma.platform.create({
    data: {
      ...rest,
      credentials: encryptCredentials(credentials),
    },
  })
  return NextResponse.json({ ...created, credentials: maskCredentials(created.credentials) }, { status: 201 })
}
