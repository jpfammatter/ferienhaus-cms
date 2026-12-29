import { NextRequest, NextResponse } from "next/server"
import { unlink } from "node:fs/promises"
import path from "node:path"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { uploadDir } from "@/lib/uploads"

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await params
  const asset = await prisma.mediaAsset.findUnique({ where: { id } })
  if (!asset) return NextResponse.json({ error: "Not found" }, { status: 404 })

  await prisma.mediaAsset.delete({ where: { id } })
  try {
    const filePath = path.join(uploadDir(), path.basename(asset.url))
    await unlink(filePath)
  } catch {
    // Datei evtl. schon weg — Datensatz ist gelöscht, das genügt
  }
  return NextResponse.json({ ok: true })
}
