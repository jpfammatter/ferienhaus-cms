import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  const locale = req.nextUrl.searchParams.get("locale") ?? "de"

  const content = await prisma.pageContent.findUnique({ where: { locale } })

  return NextResponse.json(content?.content ?? null)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { locale, content } = await req.json()
  if (locale !== "de" && locale !== "en") {
    return NextResponse.json({ error: "Ungültige Sprache" }, { status: 400 })
  }

  const result = await prisma.pageContent.upsert({
    where: { locale },
    update: { content },
    create: { locale, content },
  })

  return NextResponse.json(result)
}
