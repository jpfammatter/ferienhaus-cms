import { prisma } from "@/lib/prisma"
import { ChannelsClient } from "@/components/admin/ChannelsClient"

export default async function ChannelsPage() {
  const channels = await prisma.channelConfig.findMany({ orderBy: { createdAt: "desc" } })
  const masked = channels.map((c) => ({
    ...c,
    apiKey: c.apiKey ? `${c.apiKey.slice(0, 4)}${"•".repeat(Math.max(0, c.apiKey.length - 4))}` : null,
    apiSecret: c.apiSecret ? "••••••••" : null,
  }))

  return (
    <div className="p-8 max-w-4xl">
      <h1 className="text-3xl font-bold mb-2">Channels</h1>
      <p className="text-muted-foreground mb-8">
        Verbinde externe Buchungsplattformen (Airbnb, Booking.com etc.). Gebuchte Zeiträume
        werden importiert und im Kalender mit dem Anbieter gekennzeichnet.
      </p>
      <ChannelsClient initial={masked} />
    </div>
  )
}
