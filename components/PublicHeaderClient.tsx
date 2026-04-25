"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

type NavItem = { href: string; label: string }

type Props = {
  locale: string
  logoText: string
  ctaLabel: string
  ctaLink: string
  navItems?: NavItem[]
}

const DEFAULT_NAV: NavItem[] = [
  { href: "#erlebnis", label: "Erlebnis" },
  { href: "#komfort", label: "Komfort" },
  { href: "#galerie", label: "Galerie" },
  { href: "#bewertungen", label: "Bewertungen" },
]

export function PublicHeaderClient({ locale, logoText, ctaLabel, ctaLink, navItems = DEFAULT_NAV }: Props) {
  const pathname = usePathname()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 32)
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const isHome = pathname === `/${locale}` || pathname === `/${locale}/`
  const transparent = isHome && !scrolled

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-300 ${
        transparent
          ? "bg-transparent"
          : "bg-white/85 backdrop-blur-md border-b border-black/5"
      }`}
    >
      <div className="max-w-6xl mx-auto px-6 md:px-10 h-20 flex items-center justify-between">
        <Link href={`/${locale}`} className="group flex items-center">
          <span
            className={`text-xl md:text-2xl tracking-tight transition-colors ${
              transparent ? "text-white" : "text-slate-900"
            }`}
            style={{ fontFamily: "var(--font-serif), Georgia, serif", fontWeight: 500 }}
          >
            {logoText}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-9">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`text-sm tracking-wide transition-colors ${
                transparent
                  ? "text-white/90 hover:text-white"
                  : "text-slate-700 hover:text-slate-950"
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href={ctaLink}
          className={`inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium tracking-wide transition-all ${
            transparent
              ? "bg-white text-slate-900 hover:bg-white/90"
              : "bg-slate-900 text-white hover:bg-slate-800"
          }`}
        >
          {ctaLabel}
        </a>
      </div>
    </header>
  )
}
