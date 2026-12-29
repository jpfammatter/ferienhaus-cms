import type { Metadata } from "next"
import { Inter, Cormorant_Garamond } from "next/font/google"
import "./globals.css"
import { ThemeStyle } from "@/components/ThemeStyle"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-serif",
})

// Inhalte kommen aus der Datenbank: Änderungen im Backoffice müssen sofort sichtbar sein,
// und der Build darf keine Datenbank brauchen.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Ferienhaus CMS",
  description: "Ferienhaus Buchung und Verwaltung",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${inter.variable} ${cormorant.variable}`}>
      <head>
        <ThemeStyle />
      </head>
      <body suppressHydrationWarning className="min-h-screen bg-background font-sans font-medium antialiased text-[#222222]">
        {children}
      </body>
    </html>
  )
}
