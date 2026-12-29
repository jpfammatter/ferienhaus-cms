import path from "node:path"

/** Ausserhalb von public/, weil `next start` dort nur Dateien ausliefert, die beim Build existierten. */
export function uploadDir(): string {
  return process.env.UPLOAD_DIR || path.join(/*turbopackIgnore: true*/ process.cwd(), "data", "uploads")
}

export const UPLOAD_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".gif": "image/gif",
}
