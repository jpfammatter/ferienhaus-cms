// Einfaches Rate-Limit im Speicher. Reicht für einen einzelnen Node-Prozess.
type Entry = { count: number; resetAt: number }

const MAX_KEYS = 10_000
const store = new Map<string, Entry>()

/** Zählt einen Versuch. Gibt false zurück, sobald das Limit überschritten ist. */
export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const entry = store.get(key)
  if (entry && entry.resetAt > now) {
    entry.count++
    return entry.count <= limit
  }
  if (store.size >= MAX_KEYS) {
    for (const [k, e] of store) if (e.resetAt <= now) store.delete(k)
    if (store.size >= MAX_KEYS) store.delete(store.keys().next().value!)
  }
  store.set(key, { count: 1, resetAt: now + windowMs })
  return true
}

/** Letzter Eintrag: ihn setzt der eigene Proxy, die vorderen kann der Client fälschen. */
export function clientIp(forwardedFor: string | null | undefined): string {
  return forwardedFor?.split(",").pop()?.trim() || "unknown"
}
