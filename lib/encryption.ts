import { createCipheriv, createDecipheriv, randomBytes, createHash } from "node:crypto"

const ALGO = "aes-256-gcm"
const IV_LENGTH = 12
const TAG_LENGTH = 16

function getKey(): Buffer {
  const raw = process.env.ENCRYPTION_KEY
  if (!raw) throw new Error("ENCRYPTION_KEY ist nicht gesetzt. Bitte 32 Byte als Base64 oder Hex in der Umgebung hinterlegen.")

  if (/^[A-Fa-f0-9]{64}$/.test(raw)) return Buffer.from(raw, "hex")

  const maybeBase64 = Buffer.from(raw, "base64")
  if (maybeBase64.length === 32) return maybeBase64

  return createHash("sha256").update(raw).digest()
}

export function encrypt(plaintext: string): string {
  const key = getKey()
  const iv = randomBytes(IV_LENGTH)
  const cipher = createCipheriv(ALGO, key, iv)
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()])
  const tag = cipher.getAuthTag()
  return Buffer.concat([iv, tag, encrypted]).toString("base64")
}

export function decrypt(payload: string): string {
  const key = getKey()
  const buf = Buffer.from(payload, "base64")
  if (buf.length < IV_LENGTH + TAG_LENGTH) throw new Error("Verschlüsselter Wert ist zu kurz.")
  const iv = buf.subarray(0, IV_LENGTH)
  const tag = buf.subarray(IV_LENGTH, IV_LENGTH + TAG_LENGTH)
  const data = buf.subarray(IV_LENGTH + TAG_LENGTH)
  const decipher = createDecipheriv(ALGO, key, iv)
  decipher.setAuthTag(tag)
  return Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8")
}

export function encryptCredentials(credentials: Record<string, unknown>): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(credentials)) {
    if (v === undefined || v === null || v === "") continue
    out[k] = encrypt(typeof v === "string" ? v : JSON.stringify(v))
  }
  return out
}

export function decryptCredentials(credentials: unknown): Record<string, string> {
  if (!credentials || typeof credentials !== "object") return {}
  const out: Record<string, string> = {}
  for (const [k, v] of Object.entries(credentials as Record<string, unknown>)) {
    if (typeof v !== "string") continue
    try {
      out[k] = decrypt(v)
    } catch {
      // Altlast oder falsches Format — ignorieren statt crashen
    }
  }
  return out
}

export function maskCredentials(credentials: unknown): Record<string, string> {
  if (!credentials || typeof credentials !== "object") return {}
  const out: Record<string, string> = {}
  for (const key of Object.keys(credentials as Record<string, unknown>)) {
    out[key] = "••••••••"
  }
  return out
}
