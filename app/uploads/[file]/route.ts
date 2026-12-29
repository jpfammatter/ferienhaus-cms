import { NextRequest, NextResponse } from "next/server"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { uploadDir, UPLOAD_TYPES } from "@/lib/uploads"

export async function GET(_req: NextRequest, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const type = UPLOAD_TYPES[path.extname(file)]
  if (!type || !/^[a-f0-9-]{36}\.[a-z]+$/.test(file)) return new NextResponse("Not found", { status: 404 })

  try {
    const data = await readFile(path.join(uploadDir(), file))
    return new NextResponse(new Uint8Array(data), {
      headers: {
        "Content-Type": type,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    })
  } catch {
    return new NextResponse("Not found", { status: 404 })
  }
}
