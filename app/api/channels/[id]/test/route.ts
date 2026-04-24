import { NextRequest, NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { decryptCredentials } from "@/lib/encryption"
import { getAdapter } from "@/lib/platform-adapters"

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const platform = await prisma.platform.findUnique({ where: { id } })
  if (!platform) return NextResponse.json({ error: "Nicht gefunden" }, { status: 404 })

  const adapter = getAdapter(platform.slug)
  if (!adapter) return NextResponse.json({ error: `Kein Adapter für "${platform.slug}"` }, { status: 400 })

  const credentials = decryptCredentials(platform.credentials)
  try {
    const ok = await adapter.testConnection(credentials)
    await prisma.syncLog.create({
      data: { platformId: id, type: "TEST_CONNECTION", status: "SUCCESS", message: "Verbindung erfolgreich" },
    })
    return NextResponse.json({ ok })
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    await prisma.syncLog.create({
      data: { platformId: id, type: "TEST_CONNECTION", status: "FAILED", message: message.slice(0, 500) },
    })
    return NextResponse.json({ ok: false, error: message }, { status: 400 })
  }
}
