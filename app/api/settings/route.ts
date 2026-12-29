import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { getSettings } from "@/lib/settings"
import { settingsSchema } from "@/lib/settingsSchema"

export async function GET() {
  const settings = await getSettings()
  const session = await getServerSession(authOptions)
  if (session) return NextResponse.json(settings)

  // Öffentlich nur, was das Buchungsformular braucht (keine IBAN usw.)
  return NextResponse.json({
    bookingMode: settings.bookingMode,
    weeklyCheckInDay: settings.weeklyCheckInDay,
    contactPhone: settings.contactPhone,
    contactEmail: settings.contactEmail,
    ownerStreet: settings.ownerStreet,
    ownerZip: settings.ownerZip,
    ownerCity: settings.ownerCity,
  })
}

export async function PUT(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const parsed = settingsSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return NextResponse.json({ error: `${issue.path.join(".")}: ${issue.message}` }, { status: 400 })
  }

  await getSettings()
  const updated = await prisma.settings.update({
    where: { id: "singleton" },
    data: parsed.data,
  })
  return NextResponse.json(updated)
}
