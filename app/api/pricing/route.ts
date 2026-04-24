import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { z } from "zod"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const seasonalSchema = z.object({
  from: z.string(),
  to: z.string(),
  pricePerNight: z.number().nonnegative(),
})

const putSchema = z.object({
  basePrice: z.number().nonnegative(),
  cleaningFee: z.number().nonnegative(),
  extraGuestFee: z.number().nonnegative(),
  extraGuestAfter: z.number().int().min(1),
  currency: z.string().min(3).max(3),
  minStay: z.number().int().min(1),
  seasonalPrices: z.array(seasonalSchema).optional(),
})

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const pricing = await prisma.pricingConfig.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton" },
  })
  return NextResponse.json(pricing)
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const parsed = putSchema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const data = parsed.data
  const saved = await prisma.pricingConfig.upsert({
    where: { id: "singleton" },
    update: data,
    create: { id: "singleton", ...data },
  })
  return NextResponse.json(saved)
}
