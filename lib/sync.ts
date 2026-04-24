import { prisma } from "@/lib/prisma"
import { decryptCredentials } from "@/lib/encryption"
import { getAdapter } from "@/lib/platform-adapters"
import type { ExternalBooking } from "@/lib/platform-adapters/types"
import type { Platform } from "@prisma/client"

async function log(
  platformId: string,
  type: "PUSH_CONTENT" | "PUSH_AVAILABILITY" | "PUSH_PRICING" | "PULL_BOOKINGS" | "TEST_CONNECTION",
  status: "SUCCESS" | "FAILED" | "RUNNING",
  message?: string,
) {
  await prisma.syncLog.create({ data: { platformId, type, status, message: message?.slice(0, 500) } })
}

async function setPlatformStatus(id: string, status: "IDLE" | "RUNNING" | "SUCCESS" | "FAILED") {
  await prisma.platform.update({ where: { id }, data: { syncStatus: status, lastSyncAt: new Date() } })
}

export type SyncResult = {
  platformId: string
  pushedContent?: boolean
  pushedAvailability?: boolean
  pushedPricing?: boolean
  imported?: number
  skipped?: number
  conflicts?: number
  errors: Array<{ step: string; message: string }>
}

async function pushContent(platform: Platform, credentials: Record<string, string>, result: SyncResult) {
  const adapter = getAdapter(platform.slug)
  if (!adapter) return
  try {
    const listing = await prisma.listingData.findFirst({ where: { locale: "de" } })
    if (!listing) throw new Error("Keine Listing-Daten konfiguriert")
    await adapter.pushContent(credentials, platform.listingId, listing)
    result.pushedContent = true
    await log(platform.id, "PUSH_CONTENT", "SUCCESS")
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    result.errors.push({ step: "pushContent", message })
    await log(platform.id, "PUSH_CONTENT", "FAILED", message)
  }
}

async function pushAvailability(platform: Platform, credentials: Record<string, string>, result: SyncResult) {
  const adapter = getAdapter(platform.slug)
  if (!adapter) return
  try {
    const blocks = await prisma.booking.findMany({
      where: { status: { in: ["CONFIRMED", "PENDING"] } },
      select: { checkIn: true, checkOut: true },
    })
    await adapter.pushAvailability(
      credentials,
      platform.listingId,
      blocks.map((b) => ({ from: b.checkIn, to: b.checkOut })),
    )
    result.pushedAvailability = true
    await log(platform.id, "PUSH_AVAILABILITY", "SUCCESS")
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    result.errors.push({ step: "pushAvailability", message })
    await log(platform.id, "PUSH_AVAILABILITY", "FAILED", message)
  }
}

async function pushPricing(platform: Platform, credentials: Record<string, string>, result: SyncResult) {
  const adapter = getAdapter(platform.slug)
  if (!adapter) return
  try {
    const pricing = await prisma.pricingConfig.upsert({
      where: { id: "singleton" },
      update: {},
      create: { id: "singleton" },
    })
    await adapter.pushPricing(credentials, platform.listingId, pricing)
    result.pushedPricing = true
    await log(platform.id, "PUSH_PRICING", "SUCCESS")
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    result.errors.push({ step: "pushPricing", message })
    await log(platform.id, "PUSH_PRICING", "FAILED", message)
  }
}

async function pullBookings(platform: Platform, credentials: Record<string, string>, result: SyncResult) {
  const adapter = getAdapter(platform.slug)
  if (!adapter) return
  result.imported = 0
  result.skipped = 0
  result.conflicts = 0
  try {
    const external: ExternalBooking[] = await adapter.pullBookings(credentials, platform.listingId)
    for (const b of external) {
      const existing = await prisma.booking.findFirst({
        where: { platformId: platform.id, externalId: b.externalId },
      })
      if (existing) { result.skipped++; continue }

      const conflict = await prisma.booking.findFirst({
        where: {
          status: { in: ["CONFIRMED", "PENDING"] },
          AND: [
            { checkIn: { lt: b.checkOut } },
            { checkOut: { gt: b.checkIn } },
          ],
        },
      })

      const nameParts = b.guestName.trim().split(/\s+/)
      const firstName = nameParts.shift() ?? "Gast"
      const lastName = nameParts.join(" ") || platform.name

      await prisma.booking.create({
        data: {
          firstName,
          lastName,
          email: b.guestEmail ?? `${b.externalId}@${platform.slug}.import`,
          phone: b.guestPhone,
          checkIn: b.checkIn,
          checkOut: b.checkOut,
          guests: b.guests,
          totalPrice: b.totalPrice,
          message: b.message,
          status: conflict
            ? "CONFLICT"
            : b.status === "cancelled"
              ? "CANCELLED"
              : b.status === "pending"
                ? "PENDING"
                : "CONFIRMED",
          platformId: platform.id,
          platformName: platform.name,
          externalId: b.externalId,
        },
      })
      if (conflict) result.conflicts++
      else result.imported++
    }
    await log(
      platform.id,
      "PULL_BOOKINGS",
      "SUCCESS",
      `${result.imported} importiert, ${result.skipped} bereits vorhanden, ${result.conflicts} Konflikte`,
    )
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    result.errors.push({ step: "pullBookings", message })
    await log(platform.id, "PULL_BOOKINGS", "FAILED", message)
  }
}

export async function runSync(platformId: string): Promise<SyncResult> {
  const platform = await prisma.platform.findUnique({ where: { id: platformId } })
  if (!platform) throw new Error("Platform nicht gefunden")
  if (!platform.isActive) throw new Error("Platform ist deaktiviert")

  const credentials = decryptCredentials(platform.credentials)
  const result: SyncResult = { platformId, errors: [] }

  await setPlatformStatus(platformId, "RUNNING")

  if (platform.syncContent) await pushContent(platform, credentials, result)
  if (platform.syncAvailability) await pushAvailability(platform, credentials, result)
  if (platform.syncPricing) await pushPricing(platform, credentials, result)
  if (platform.syncBookings) await pullBookings(platform, credentials, result)

  await setPlatformStatus(platformId, result.errors.length > 0 ? "FAILED" : "SUCCESS")
  return result
}
