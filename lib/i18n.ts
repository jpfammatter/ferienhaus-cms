import { getRequestConfig } from "next-intl/server"
import { hasLocale } from "next-intl"

const locales = ["de", "en"] as const

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = hasLocale(locales, await requestLocale) ? await requestLocale : "de"
  return {
    locale: locale ?? "de",
    messages: (await import(`../messages/${locale ?? "de"}.json`)).default,
  }
})
