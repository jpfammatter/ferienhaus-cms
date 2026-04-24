import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { z } from "zod"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const imageSchema = z.object({
  url: z.string().min(1),
  caption: z.string().optional().default(""),
  order: z.number().int().min(0).default(0),
})

const putSchema = z.object({
  locale: z.string().min(2).max(5),
  title: z.string().min(1),
  description: z.string().default(""),
  amenities: z.array(z.string()).default([]),
  houseRules: z.string().optional().nullable(),
  images: z.array(imageSchema).default([]),
})

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const locale = new URL(req.url).searchParams.get("locale") ?? "de"
  const listing = await prisma.listingData.findUnique({ where: { locale } })
  return NextResponse.json(listing)
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const parsed = putSchema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { locale, ...rest } = parsed.data
  const saved = await prisma.listingData.upsert({
    where: { locale },
    update: rest,
    create: { locale, ...rest },
  })

  return NextResponse.json(saved)
}
