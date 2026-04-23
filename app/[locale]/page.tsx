import { prisma } from "@/lib/prisma"
import PublicRenderer from "@/components/builder/PublicRenderer"

export default async function PublicPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  const pageContent = await prisma.pageContent.findUnique({
    where: { locale },
  })

  return <PublicRenderer content={pageContent?.content ?? null} locale={locale} />
}
