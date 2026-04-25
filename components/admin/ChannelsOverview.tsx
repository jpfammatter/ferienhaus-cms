"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast, Toaster } from "sonner"
import { Plus, RefreshCw, Settings, Trash2, RefreshCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Platform } from "@prisma/client"

type PlatformView = Omit<Platform, "credentials"> & { credentials: Record<string, string> }
type AdapterRef = { slug: string; name: string }

const statusLabels: Record<string, string> = {
  IDLE: "Bereit",
  RUNNING: "Läuft",
  SUCCESS: "Erfolgreich",
  FAILED: "Fehler",
}

const statusVariants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  IDLE: "outline",
  RUNNING: "secondary",
  SUCCESS: "default",
  FAILED: "destructive",
}

export function ChannelsOverview({
  initial,
  adapters,
}: {
  initial: PlatformView[]
  adapters: AdapterRef[]
}) {
  const router = useRouter()
  const [items, setItems] = useState<PlatformView[]>(initial)
  const [addOpen, setAddOpen] = useState(false)
  const [syncingIds, setSyncingIds] = useState<Set<string>>(new Set())

  async function create(data: { name: string; slug: string }) {
    const res = await fetch("/api/channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      const e = await res.json().catch(() => ({}))
      toast.error(e.error ? JSON.stringify(e.error) : "Fehler beim Anlegen")
      return
    }
    const created = (await res.json()) as PlatformView
    setItems((prev) => [created, ...prev])
    setAddOpen(false)
    toast.success("Plattform angelegt. Credentials jetzt hinterlegen.")
    router.push(`/admin/channels/${created.id}`)
  }

  async function remove(id: string) {
    if (!confirm("Plattform wirklich entfernen? Importierte Buchungen bleiben erhalten.")) return
    const res = await fetch(`/api/channels/${id}`, { method: "DELETE" })
    if (!res.ok) { toast.error("Fehler beim Löschen"); return }
    setItems((prev) => prev.filter((p) => p.id !== id))
    toast.success("Entfernt")
  }

  async function sync(id: string) {
    setSyncingIds((prev) => new Set(prev).add(id))
    try {
      const res = await fetch(`/api/channels/${id}/sync`, { method: "POST" })
      const data = await res.json()
      if (!res.ok && res.status !== 207) {
        toast.error(data.error ?? "Sync fehlgeschlagen")
      } else if (data.errors?.length > 0) {
        toast.error(`Sync mit Fehlern: ${data.errors.map((e: { step: string }) => e.step).join(", ")}`)
      } else {
        toast.success(`Sync ok — ${data.imported ?? 0} neu, ${data.skipped ?? 0} bereits vorhanden${data.conflicts ? `, ${data.conflicts} Konflikte` : ""}`)
      }
      router.refresh()
    } finally {
      setSyncingIds((prev) => {
        const next = new Set(prev)
        next.delete(id)
        return next
      })
    }
  }

  async function syncAll() {
    for (const p of items) {
      if (p.isActive) await sync(p.id)
    }
  }

  return (
    <>
      <Toaster />
      <div className="mb-6 flex items-center justify-between">
        <Button variant="outline" onClick={syncAll} disabled={items.length === 0}>
          <RefreshCcw className="h-4 w-4 mr-2" />
          Alle synchronisieren
        </Button>
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="h-4 w-4 mr-2" />
            Neue Plattform hinzufügen
          </DialogTrigger>
          <AddPlatformDialog adapters={adapters} onSubmit={create} onClose={() => setAddOpen(false)} />
        </Dialog>
      </div>

      {items.length === 0 ? (
        <div className="border-2 border-dashed rounded-lg p-12 text-center text-muted-foreground">
          Noch keine Plattform verbunden. Klick auf „Neue Plattform hinzufügen".
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((p) => (
            <Card key={p.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0">
                <CardTitle className="flex items-center gap-2">
                  {p.name}
                  <Badge variant="outline">{p.slug}</Badge>
                  {!p.isActive && <Badge variant="secondary">deaktiviert</Badge>}
                </CardTitle>
                <Badge variant={statusVariants[p.syncStatus]}>{statusLabels[p.syncStatus]}</Badge>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  {p.lastSyncAt
                    ? `Letzter Sync: ${new Date(p.lastSyncAt).toLocaleString("de-CH")}`
                    : "Noch nicht synchronisiert"}
                </p>
                <p className="text-xs text-muted-foreground">
                  {Object.keys(p.credentials).length === 0
                    ? "⚠️ Keine Credentials gesetzt"
                    : `Credentials: ${Object.keys(p.credentials).join(", ")}`}
                </p>
                <div className="flex gap-2 pt-2">
                  <Button nativeButton={false} render={<Link href={`/admin/channels/${p.id}`} />} size="sm" variant="outline">
                    <Settings className="h-4 w-4 mr-2" />
                    Einstellungen
                  </Button>
                  <Button size="sm" onClick={() => sync(p.id)} disabled={syncingIds.has(p.id) || !p.isActive}>
                    <RefreshCw className={`h-4 w-4 mr-2 ${syncingIds.has(p.id) ? "animate-spin" : ""}`} />
                    {syncingIds.has(p.id) ? "…" : "Synchronisieren"}
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => remove(p.id)} className="text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="mt-10 border-t pt-6">
        <h2 className="font-semibold mb-3">Inhalte, die an alle Plattformen gesendet werden</h2>
        <div className="flex gap-3">
          <Button nativeButton={false} render={<Link href="/admin/channels/listing" />} variant="outline">
            Listing-Daten (Texte, Bilder, Ausstattung)
          </Button>
          <Button nativeButton={false} render={<Link href="/admin/channels/pricing" />} variant="outline">
            Preiskonfiguration
          </Button>
        </div>
      </div>
    </>
  )
}

function AddPlatformDialog({
  adapters,
  onSubmit,
  onClose,
}: {
  adapters: AdapterRef[]
  onSubmit: (data: { name: string; slug: string }) => void
  onClose: () => void
}) {
  const [slug, setSlug] = useState(adapters[0]?.slug ?? "")
  const [name, setName] = useState(adapters[0]?.name ?? "")

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Plattform hinzufügen</DialogTitle>
      </DialogHeader>
      <div className="space-y-4 py-2">
        <div>
          <Label>Anbieter</Label>
          <Select
            value={slug}
            onValueChange={(v) => {
              if (!v) return
              setSlug(v)
              const a = adapters.find((x) => x.slug === v)
              if (a) setName(a.name)
            }}
          >
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {adapters.map((a) => (
                <SelectItem key={a.slug} value={a.slug}>{a.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Anzeigename</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="z.B. Chalet auf Airbnb" />
        </div>
      </div>
      <DialogFooter>
        <Button variant="ghost" onClick={onClose}>Abbrechen</Button>
        <Button disabled={!name || !slug} onClick={() => onSubmit({ name, slug })}>Anlegen</Button>
      </DialogFooter>
    </DialogContent>
  )
}
