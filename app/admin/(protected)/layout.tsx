import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { AdminSidebar } from "@/components/admin/AdminSidebar"
import { SessionProvider } from "@/components/admin/SessionProvider"
import { getSettings } from "@/lib/settings"

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect("/admin/login")

  const settings = await getSettings()

  return (
    <SessionProvider session={session}>
      <div className="flex min-h-screen">
        <AdminSidebar channelsEnabled={settings.channelsEnabled} />
        <main className="flex-1 overflow-auto bg-muted/20">
          {children}
        </main>
      </div>
    </SessionProvider>
  )
}
