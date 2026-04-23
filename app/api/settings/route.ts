import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getSettings } from "@/lib/settings"

export async function GET() {
  const settings = await getSettings()
  return NextResponse.json(settings)
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const data = await req.json()
  delete data.id
  delete data.updatedAt

  await getSettings()
  const updated = await prisma.settings.update({
    where: { id: "singleton" },
    data,
  })
  return NextResponse.json(updated)
}
