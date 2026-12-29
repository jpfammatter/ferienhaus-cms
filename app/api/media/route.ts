import { NextRequest, NextResponse } from "next/server"
import { writeFile, mkdir } from "node:fs/promises"
import path from "node:path"
import { randomUUID } from "node:crypto"
import { getServerSession } from "next-auth"
import sharp from "sharp"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { uploadDir } from "@/lib/uploads"

const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"])
const CONVERTIBLE = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"])
const MAX_BYTES = 10 * 1024 * 1024

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const items = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } })
  return NextResponse.json(items)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const form = await req.formData()
  const file = form.get("file")
  if (!(file instanceof File)) return NextResponse.json({ error: "Keine Datei" }, { status: 400 })
  if (!ALLOWED.has(file.type)) return NextResponse.json({ error: `Dateityp nicht erlaubt: ${file.type}` }, { status: 400 })
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "Datei > 10 MB" }, { status: 400 })

  const input = Buffer.from(await file.arrayBuffer())

  let outputBuffer: Buffer
  let outputMime: string
  let outputExt: string
  let width: number | undefined
  let height: number | undefined

  // Inhalt prüfen, nicht nur den vom Client gemeldeten MIME-Typ
  try {
    if (CONVERTIBLE.has(file.type)) {
      const { data, info } = await sharp(input, { animated: false })
        .rotate()
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true })
      width = info.width
      height = info.height
      outputBuffer = data
      outputMime = "image/webp"
      outputExt = ".webp"
    } else {
      const meta = await sharp(input).metadata()
      if (meta.format !== "gif") throw new Error("kein GIF")
      width = meta.width
      height = meta.height
      outputBuffer = input
      outputMime = "image/gif"
      outputExt = ".gif"
    }
  } catch {
    return NextResponse.json({ error: "Datei ist kein gültiges Bild" }, { status: 400 })
  }

  const dir = uploadDir()
  await mkdir(dir, { recursive: true })
  const safeName = `${randomUUID()}${outputExt}`
  await writeFile(path.join(dir, safeName), outputBuffer)

  const asset = await prisma.mediaAsset.create({
    data: {
      filename: file.name.slice(0, 255),
      url: `/uploads/${safeName}`,
      mimeType: outputMime,
      size: outputBuffer.byteLength,
      width,
      height,
    },
  })

  return NextResponse.json(asset, { status: 201 })
}
