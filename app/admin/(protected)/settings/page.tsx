import { getSettings } from "@/lib/settings"
import { SettingsForm } from "@/components/admin/SettingsForm"

export default async function SettingsPage() {
  const settings = await getSettings()
  return (
    <div className="p-8 max-w-3xl">
      <h1 className="text-3xl font-bold mb-8">Einstellungen</h1>
      <SettingsForm initial={settings} />
    </div>
  )
}
