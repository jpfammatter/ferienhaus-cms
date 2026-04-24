import type { PlatformAdapter } from "./types"
import { airbnbAdapter } from "./airbnb"
import { bookingComAdapter } from "./booking-com"
import { vrboAdapter } from "./vrbo"

const registry = new Map<string, PlatformAdapter>()

function register(adapter: PlatformAdapter) {
  registry.set(adapter.slug, adapter)
}

register(airbnbAdapter)
register(bookingComAdapter)
register(vrboAdapter)

export function getAdapter(slug: string): PlatformAdapter | undefined {
  return registry.get(slug)
}

export function listAdapters(): Array<{ slug: string; name: string }> {
  return Array.from(registry.values()).map((a) => ({ slug: a.slug, name: a.name }))
}

export type { PlatformAdapter, ExternalBooking, DateRange } from "./types"
