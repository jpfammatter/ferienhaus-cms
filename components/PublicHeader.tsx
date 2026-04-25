import { getSettings } from "@/lib/settings"
import { PublicHeaderClient } from "./PublicHeaderClient"

export async function PublicHeader({ locale }: { locale: string }) {
  const s = await getSettings()
  const logoText = s.headerLogoText || s.siteName

  return (
    <PublicHeaderClient
      locale={locale}
      logoText={logoText || "Chalet"}
      ctaLabel={s.headerCtaLabel || "Jetzt buchen"}
      ctaLink={s.headerCtaLink || "#buchung"}
    />
  )
}
