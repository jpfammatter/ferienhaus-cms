import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  title: "Ferienhaus CMS",
  description: "Ferienhaus Buchung und Verwaltung",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={inter.variable}>
      <body className="min-h-screen bg-background font-sans font-medium antialiased text-[#222222]">
        {children}
      </body>
    </html>
  )
}
