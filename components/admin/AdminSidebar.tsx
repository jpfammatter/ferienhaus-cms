"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { signOut } from "next-auth/react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  FileText,
  Pencil,
  LogOut,
  Home,
  Image as ImageIcon,
  Plug,
  Settings as SettingsIcon,
} from "lucide-react"

const baseNavItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/editor", label: "Page Editor", icon: Pencil },
  { href: "/admin/media", label: "Medien", icon: ImageIcon },
  { href: "/admin/bookings", label: "Buchungen", icon: BookOpen },
  { href: "/admin/calendar", label: "Kalender", icon: CalendarDays },
  { href: "/admin/invoices", label: "Rechnungen", icon: FileText },
  { href: "/admin/settings", label: "Einstellungen", icon: SettingsIcon },
]

export function AdminSidebar({ channelsEnabled = false }: { channelsEnabled?: boolean }) {
  const pathname = usePathname()
  const navItems = channelsEnabled
    ? [
        ...baseNavItems.slice(0, 5),
        { href: "/admin/channels", label: "Channels", icon: Plug },
        ...baseNavItems.slice(5),
      ]
    : baseNavItems

  return (
    <aside className="w-64 min-h-screen bg-card border-r flex flex-col">
      <div className="p-6 border-b">
        <h1 className="font-bold text-lg flex items-center gap-2">
          <Home className="h-5 w-5" />
          Ferienhaus CMS
        </h1>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
              pathname === href
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Icon className="h-4 w-4" />
            {label}
          </Link>
        ))}
      </nav>

      <div className="p-4 border-t">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-muted-foreground"
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
        >
          <LogOut className="h-4 w-4" />
          Abmelden
        </Button>
        <div className="mt-2">
          <Link
            href="/de"
            target="_blank"
            className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground"
          >
            <Home className="h-3 w-3" />
            Website ansehen
          </Link>
        </div>
      </div>
    </aside>
  )
}
