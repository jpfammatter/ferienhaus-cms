import { NextRequest, NextResponse } from "next/server"
import { writeFile, mkdir } from "node:fs/promises"
import path from "node:path"
import { randomUUID } from "node:crypto"
import { getServerSession } from "next-auth"
import sharp from "sharp"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads")
const ALLOWED = new Set(["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif", "image/svg+xml"])
const CONVERTIBLE = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"])
const MAX_BYTES = 10 * 1024 * 1024

export async function GET() {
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

  await mkdir(UPLOAD_DIR, { recursive: true })

  const input = Buffer.from(await file.arrayBuffer())

  let outputBuffer: Buffer
  let outputMime: string
  let outputExt: string
  let width: number | undefined
  let height: number | undefined

  if (CONVERTIBLE.has(file.type)) {
    const pipeline = sharp(input, { animated: false }).rotate()
    const meta = await pipeline.metadata()
    width = meta.width
    height = meta.height
    outputBuffer = await pipeline.webp({ quality: 82 }).toBuffer()
    outputMime = "image/webp"
    outputExt = ".webp"
  } else {
    outputBuffer = input
    outputMime = file.type
    outputExt = extFromMime(file.type) || path.extname(file.name) || ""
  }

  const safeName = `${randomUUID()}${outputExt}`
  await writeFile(path.join(UPLOAD_DIR, safeName), outputBuffer)

  const asset = await prisma.mediaAsset.create({
    data: {
      filename: file.name,
      url: `/uploads/${safeName}`,
      mimeType: outputMime,
      size: outputBuffer.byteLength,
      width,
      height,
    },
  })

  return NextResponse.json(asset, { status: 201 })
}

function extFromMime(m: string) {
  switch (m) {
    case "image/jpeg": return ".jpg"
    case "image/png": return ".png"
    case "image/webp": return ".webp"
    case "image/gif": return ".gif"
    case "image/avif": return ".avif"
    case "image/svg+xml": return ".svg"
    default: return ""
  }
}
