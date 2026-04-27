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

  const variant = transparent ? "transparent" : "solid"

  return (
    <header className={`public-header public-header--${variant}`}>
      <div className="public-header-bar">
        <Link href={`/${locale}`} className="group flex items-center">
          <span
            className={`public-brand-mark public-brand-mark--${variant} text-xl md:text-2xl`}
          >
            {logoText}
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-9">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={`public-nav-link public-nav-link--${variant}`}
            >
              {item.label}
            </a>
          ))}
        </nav>

        <a
          href={ctaLink}
          className={`public-cta ${transparent ? "public-cta--light" : "public-cta--primary"}`}
          style={{ padding: "0.625rem 1.25rem" }}
        >
          {ctaLabel}
        </a>
      </div>
    </header>
  )
}
