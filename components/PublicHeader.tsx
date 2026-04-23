"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export function PublicHeader() {
  const pathname = usePathname()
  // Basic locale extraction, fallback to "de" if not present
  const locale = pathname.split('/')[1] || "de"

  return (
    <header className="sticky top-0 z-50 w-full backdrop-blur-xl bg-white/70 border-b border-gray-100/50 shadow-sm transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        <Link href={`/${locale}`} className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:scale-105 transition-transform">
            S
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800">Silberdistel</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link href={`/${locale}`} className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
            Startseite
          </Link>
          <a href="#buchung" className="text-sm font-medium text-slate-600 hover:text-indigo-600 transition-colors">
            Verfügbarkeit
          </a>
        </nav>

        <div className="flex items-center gap-4">
          <a 
            href="#buchung" 
            className="inline-flex items-center justify-center rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-lg shadow-slate-900/20 hover:bg-slate-800 hover:-translate-y-0.5 transition-all focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
          >
            Buchen
          </a>
        </div>
      </div>
    </header>
  )
}
