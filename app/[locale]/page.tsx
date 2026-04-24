import { prisma } from "@/lib/prisma"
import PublicRenderer from "@/components/builder/PublicRenderer"

import { PublicHeader } from "@/components/PublicHeader"
import { PublicFooter } from "@/components/PublicFooter"

export default async function PublicPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  const pageContent = await prisma.pageContent.findUnique({
    where: { locale },
  })

  return (
    <div className="flex flex-col min-h-screen bg-white">
      <PublicHeader locale={locale} />
      <div className="flex-grow">
        <PublicRenderer content={pageContent?.content ?? null} locale={locale} />
      </div>
      <PublicFooter />
    </div>
  )
}
