import { getSettings } from "@/lib/settings"
import { safeCss } from "@/lib/settingsSchema"

export async function ThemeStyle() {
  const s = await getSettings()
  const css = `:root {
  --primary: ${safeCss(s.primaryColor, "oklch(0.205 0 0)")};
  --accent: ${safeCss(s.accentColor, "oklch(0.97 0 0)")};
  --radius: ${safeCss(s.borderRadius, "0.625rem")};
}`
  return <style dangerouslySetInnerHTML={{ __html: css }} />
}
