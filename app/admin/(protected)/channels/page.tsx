import { prisma } from "@/lib/prisma"
import { ChannelsOverview } from "@/components/admin/ChannelsOverview"
import { listAdapters } from "@/lib/platform-adapters"
import { maskCredentials } from "@/lib/encryption"

export default async function ChannelsPage() {
  const platforms = await prisma.platform.findMany({ orderBy: { createdAt: "desc" } })
  const masked = platforms.map((p) => ({
    ...p,
    credentials: maskCredentials(p.credentials),
  }))

  return (
    <div className="p-8 max-w-5xl">
      <h1 className="text-3xl font-bold mb-2">Channel Manager</h1>
      <p className="text-muted-foreground mb-8">
        Verbinde externe Buchungsplattformen (Airbnb, Booking.com, VRBO). Texte, Bilder, Preise
        und Verfügbarkeit werden zentral hier gepflegt und an die Plattformen gesynct.
        Eingehende Buchungen werden automatisch importiert.
      </p>
      <ChannelsOverview initial={masked} adapters={listAdapters()} />
    </div>
  )
}
