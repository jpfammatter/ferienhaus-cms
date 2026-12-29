import { createHash, timingSafeEqual } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { getSettings } from "@/lib/settings"
import { runSync } from "@/lib/sync"

export async function POST(req: NextRequest) {
  return handle(req)
}

export async function GET(req: NextRequest) {
  return handle(req)
}

async function handle(req: NextRequest) {
  const secret = process.env.CRON_SECRET
  if (!secret) return NextResponse.json({ error: "CRON_SECRET nicht konfiguriert" }, { status: 500 })

  const digest = (s: string) => createHash("sha256").update(s).digest()
  const auth = req.headers.get("authorization") ?? ""
  if (!timingSafeEqual(digest(auth), digest(`Bearer ${secret}`))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  const settings = await getSettings()
  if (!settings.channelsEnabled) {
    return NextResponse.json({ skipped: "channels-disabled", ran: 0, results: [] })
  }

  const now = new Date()
  const platforms = await prisma.platform.findMany({
    where: { isActive: true, autoSync: true },
  })

  const results: Array<{ id: string; slug: string } & Record<string, unknown>> = []

  for (const p of platforms) {
    const due =
      !p.lastSyncAt ||
      now.getTime() - p.lastSyncAt.getTime() >= p.syncIntervalMin * 60_000

    if (!due) continue

    try {
      const r = await runSync(p.id)
      results.push({ id: p.id, slug: p.slug, ...r })
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err)
      results.push({ id: p.id, slug: p.slug, error: message })
    }
  }

  return NextResponse.json({ ran: results.length, results })
}
