import { redirect } from "next/navigation"
import { getSettings } from "@/lib/settings"

export default async function ChannelsLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings()
  if (!settings.channelsEnabled) redirect("/admin/settings")
  return <>{children}</>
}
