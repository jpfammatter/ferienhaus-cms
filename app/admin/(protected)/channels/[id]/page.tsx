import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { maskCredentials } from "@/lib/encryption"
import { PlatformConfigClient } from "@/components/admin/PlatformConfigClient"

export default async function PlatformConfigPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const platform = await prisma.platform.findUnique({
    where: { id },
    include: { syncLogs: { orderBy: { createdAt: "desc" }, take: 100 } },
  })
  if (!platform) notFound()

  const keys = Object.keys((platform.credentials ?? {}) as Record<string, unknown>)
  const data = {
    ...platform,
    credentials: maskCredentials(platform.credentials),
    credentialKeys: keys,
  }

  return (
    <div className="p-8 max-w-4xl">
      <PlatformConfigClient initial={data} />
    </div>
  )
}
