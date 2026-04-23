import { getSettings } from "@/lib/settings"

export async function ThemeStyle() {
  const s = await getSettings()
  const css = `:root {
  --primary: ${s.primaryColor};
  --accent: ${s.accentColor};
  --radius: ${s.borderRadius};
}`
  return <style dangerouslySetInnerHTML={{ __html: css }} />
}
