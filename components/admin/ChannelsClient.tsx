"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast, Toaster } from "sonner"
import { Plus, RefreshCw, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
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
import { SOURCE_LABELS, SOURCE_COLORS } from "@/lib/channels"
import type { BookingSource } from "@prisma/client"

type Channel = {
  id: string
  name: string
  source: BookingSource
  apiKey: string | null
  apiSecret: string | null
  baseUrl: string | null
  listingId: string | null
  enabled: boolean
  lastSyncAt: Date | null
  lastError: string | null
}

const EXTERNAL_SOURCES: BookingSource[] = [
  "AIRBNB", "BOOKING", "VRBO", "SMOOBU", "HOSTAWAY", "HOSTEX", "LODGIFY", "OTHER",
]

export function ChannelsClient({ initial }: { initial: Channel[] }) {
  const router = useRouter()
  const [channels, setChannels] = useState<Channel[]>(initial)
  const [addOpen, setAddOpen] = useState(false)
  const [syncingId, setSyncingId] = useState<string | null>(null)

  async function createChannel(data: Partial<Channel>) {
    const res = await fetch("/api/channels", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!res.ok) { toast.error("Fehler beim Anlegen"); return }
    const created = (await res.json()) as Channel
    setChannels((prev) => [created, ...prev])
    toast.success("Channel angelegt")
    setAddOpen(false)
  }

  async function updateChannel(id: string, data: Partial<Channel>) {
    const res = await fetch(`/api/channels/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!res.ok) { toast.error("Fehler beim Speichern"); return }
    const updated = (await res.json()) as Channel
    setChannels((prev) => prev.map((c) => (c.id === id ? updated : c)))
  }

  async function remove(id: string) {
    if (!confirm("Channel wirklich löschen? Importierte Buchungen bleiben erhalten.")) return
    const res = await fetch(`/api/channels/${id}`, { method: "DELETE" })
    if (!res.ok) { toast.error("Fehler beim Löschen"); return }
    setChannels((prev) => prev.filter((c) => c.id !== id))
    toast.success("Channel gelöscht")
  }

  async function sync(id: string) {
    setSyncingId(id)
    try {
      const res = await fetch(`/api/channels/${id}/sync`, { method: "POST" })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error ?? "Sync fehlgeschlagen")
      } else {
        toast.success(`Sync ok — ${data.imported} neu, ${data.skipped} bereits vorhanden`)
        router.refresh()
      }
    } finally {
      setSyncingId(null)
    }
  }

  return (
    <>
      <Toaster />
      <div className="mb-6 flex justify-end">
        <Dialog open={addOpen} onOpenChange={setAddOpen}>
          <DialogTrigger render={<Button />}>
            <Plus className="h-4 w-4 mr-2" /> Channel hinzufügen
          </DialogTrigger>
          <AddChannelDialog onSubmit={createChannel} onClose={() => setAddOpen(false)} />
        </Dialog>
      </div>

      {channels.length === 0 ? (
        <div className="border-2 border-dashed rounded-lg p-12 text-center text-muted-foreground">
          Noch keine Channels verbunden. Klick auf „Channel hinzufügen" um zu starten.
        </div>
      ) : (
        <div className="space-y-4">
          {channels.map((c) => (
            <ChannelCard
              key={c.id}
              channel={c}
              syncing={syncingId === c.id}
              onUpdate={(data) => updateChannel(c.id, data)}
              onDelete={() => remove(c.id)}
              onSync={() => sync(c.id)}
            />
          ))}
        </div>
      )}
    </>
  )
}

function ChannelCard({
  channel,
  syncing,
  onUpdate,
  onDelete,
  onSync,
}: {
  channel: Channel
  syncing: boolean
  onUpdate: (data: Partial<Channel>) => void
  onDelete: () => void
  onSync: () => void
}) {
  const [apiKey, setApiKey] = useState("")
  const [apiSecret, setApiSecret] = useState("")
  const [baseUrl, setBaseUrl] = useState(channel.baseUrl ?? "")
  const [listingId, setListingId] = useState(channel.listingId ?? "")

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <div className="flex items-center gap-3">
          <span
            className="inline-block w-3 h-3 rounded-full"
            style={{ background: SOURCE_COLORS[channel.source] }}
          />
          <div>
            <CardTitle className="flex items-center gap-2">
              {channel.name}
              <Badge variant="outline">{SOURCE_LABELS[channel.source]}</Badge>
              {!channel.enabled && <Badge variant="secondary">deaktiviert</Badge>}
            </CardTitle>
            <p className="text-xs text-muted-foreground mt-1">
              {channel.lastSyncAt
                ? `Letzter Sync: ${new Date(channel.lastSyncAt).toLocaleString("de-CH")}`
                : "Noch nicht synchronisiert"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            checked={channel.enabled}
            onCheckedChange={(v) => onUpdate({ enabled: v })}
          />
          <Button
            size="sm"
            variant="outline"
            onClick={onSync}
            disabled={syncing || !channel.enabled}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Synchronisiere…" : "Jetzt synchronisieren"}
          </Button>
          <Button size="icon" variant="ghost" onClick={onDelete} className="text-destructive">
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {channel.lastError && (
          <div className="bg-destructive/10 text-destructive text-sm rounded-md p-3">
            {channel.lastError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>API-Key {channel.apiKey && <span className="text-xs text-muted-foreground ml-2">gesetzt ({channel.apiKey})</span>}</Label>
            <div className="flex gap-2">
              <Input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={channel.apiKey ? "Neuen Key eingeben, um zu ersetzen" : "API-Key eingeben"}
              />
              <Button
                size="sm"
                variant="secondary"
                disabled={apiKey.length === 0}
                onClick={() => { onUpdate({ apiKey }); setApiKey("") }}
              >
                Speichern
              </Button>
            </div>
          </div>
          <div>
            <Label>API-Secret (optional) {channel.apiSecret && <span className="text-xs text-muted-foreground ml-2">gesetzt</span>}</Label>
            <div className="flex gap-2">
              <Input
                type="password"
                value={apiSecret}
                onChange={(e) => setApiSecret(e.target.value)}
                placeholder={channel.apiSecret ? "Neues Secret eingeben, um zu ersetzen" : "Nur falls vom Anbieter benötigt"}
              />
              <Button
                size="sm"
                variant="secondary"
                disabled={apiSecret.length === 0}
                onClick={() => { onUpdate({ apiSecret }); setApiSecret("") }}
              >
                Speichern
              </Button>
            </div>
          </div>
          <div>
            <Label>Listing-ID (optional)</Label>
            <div className="flex gap-2">
              <Input
                value={listingId}
                onChange={(e) => setListingId(e.target.value)}
                placeholder="ID des Inserats beim Anbieter"
              />
              <Button
                size="sm"
                variant="secondary"
                disabled={listingId === (channel.listingId ?? "")}
                onClick={() => onUpdate({ listingId: listingId || null })}
              >
                Speichern
              </Button>
            </div>
          </div>
          <div>
            <Label>Base-URL (optional)</Label>
            <div className="flex gap-2">
              <Input
                value={baseUrl}
                onChange={(e) => setBaseUrl(e.target.value)}
                placeholder="https://api.example.com"
              />
              <Button
                size="sm"
                variant="secondary"
                disabled={baseUrl === (channel.baseUrl ?? "")}
                onClick={() => onUpdate({ baseUrl: baseUrl || null })}
              >
                Speichern
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function AddChannelDialog({
  onSubmit,
  onClose,
}: {
  onSubmit: (data: Partial<Channel>) => void
  onClose: () => void
}) {
  const [name, setName] = useState("")
  const [source, setSource] = useState<BookingSource>("AIRBNB")
  const [apiKey, setApiKey] = useState("")

  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Neuen Channel verbinden</DialogTitle>
      </DialogHeader>
      <div className="space-y-4 py-2">
        <div>
          <Label>Name</Label>
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="z.B. Chalet auf Airbnb" />
        </div>
        <div>
          <Label>Anbieter</Label>
          <Select value={source} onValueChange={(v) => setSource(v as BookingSource)}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              {EXTERNAL_SOURCES.map((s) => (
                <SelectItem key={s} value={s}>{SOURCE_LABELS[s]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>API-Key (optional, kann später gesetzt werden)</Label>
          <Input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="API-Key eingeben"
          />
        </div>
      </div>
      <DialogFooter>
        <Button variant="ghost" onClick={onClose}>Abbrechen</Button>
        <Button
          disabled={!name}
          onClick={() => onSubmit({ name, source, apiKey: apiKey || null })}
        >
          Verbinden
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
