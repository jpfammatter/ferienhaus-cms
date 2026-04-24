import { prisma } from "@/lib/prisma"
import { ListingDataForm } from "@/components/admin/ListingDataForm"

export default async function ListingPage() {
  const de = await prisma.listingData.findUnique({ where: { locale: "de" } })
  const en = await prisma.listingData.findUnique({ where: { locale: "en" } })

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-2">Listing-Daten</h1>
      <p className="text-muted-foreground mb-8">
        Zentrale Inhalte, die an alle aktiven Plattformen gesendet werden.
      </p>
      <ListingDataForm initialDe={de} initialEn={en} />
    </div>
  )
}
