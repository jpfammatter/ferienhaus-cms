import type { NextConfig } from "next"
import createNextIntlPlugin from "next-intl/plugin"

const withNextIntl = createNextIntlPlugin("./lib/i18n.ts")

const nextConfig: NextConfig = {
  serverExternalPackages: ["pdfkit", "swissqrbill"],
}

export default withNextIntl(nextConfig)
