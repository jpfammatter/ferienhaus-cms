"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast, Toaster } from "sonner"
import { ArrowLeft, CheckCircle2, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { Platform, SyncLog } from "@prisma/client"

type Props = {
  initial: Omit<Platform, "credentials"> & {
    credentials: Record<string, string>
    credentialKeys: string[]
    syncLogs: SyncLog[]
  }
}

const INTERVAL_OPTIONS = [
  { value: 15, label: "15 Minuten" },
  { value: 30, label: "30 Minuten" },
  { value: 60, label: "1 Stunde" },
  { value: 360, label: "6 Stunden" },
]

const typeLabels: Record<string, string> = {
  PUSH_CONTENT: "Content-Push",
  PUSH_AVAILABILITY: "Verfügbarkeit",
  PUSH_PRICING: "Preise",
  PULL_BOOKINGS: "Buchungs-Import",
  TEST_CONNECTION: "Verbindungstest",
}

const logStatusColor: Record<string, string> = {
  SUCCESS: "text-green-600",
  FAILED: "text-red-600",
  RUNNING: "text-amber-600",
  IDLE: "text-muted-foreground",
}

export function PlatformConfigClient({ initial }: Props) {
  const router = useRouter()
  const [p, setP] = useState(initial)
  const [listingId, setListingId] = useState(initial.listingId ?? "")
  const [logTypeFilter, setLogTypeFilter] = useState<string>("ALL")
  const [logStatusFilter, setLogStatusFilter] = useState<string>("ALL")

  async function patch(data: Partial<Platform> & { credentials?: Record<string, string> }) {
    const res = await fetch(`/api/channels/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    })
    if (!res.ok) { toast.error("Fehler beim Speichern"); return }
    const updated = await res.json()
    setP((prev) => ({ ...prev, ...updated, credentialKeys: Object.keys(updated.credentials ?? {}) }))
    router.refresh()
  }

  async function testConnection() {
    const res = await fetch(`/api/channels/${p.id}/test`, { method: "POST" })
    const data = await res.json()
    if (res.ok && data.ok) toast.success("Verbindung erfolgreich")
    else toast.error(data.error ?? "Verbindung fehlgeschlagen")
    router.refresh()
  }

  const filteredLogs = p.syncLogs.filter((l) => {
    if (logTypeFilter !== "ALL" && l.type !== logTypeFilter) return false
    if (logStatusFilter !== "ALL" && l.status !== logStatusFilter) return false
    return true
  })

  return (
    <>
      <Toaster />
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button nativeButton={false} render={<Link href="/admin/channels" />} size="sm" variant="ghost">
            <ArrowLeft className="h-4 w-4 mr-1" /> Zurück
          </Button>
          <h1 className="text-2xl font-bold">{p.name}</h1>
          <Badge variant="outline">{p.slug}</Badge>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted-foreground">Aktiv</span>
          <Switch
            checked={p.isActive}
            onCheckedChange={(v) => patch({ isActive: v })}
          />
        </div>
      </div>

      <Tabs defaultValue="connection" className="space-y-4">
        <TabsList>
          <TabsTrigger value="connection">Verbindung</TabsTrigger>
          <TabsTrigger value="sync">Sync-Einstellungen</TabsTrigger>
          <TabsTrigger value="logs">Sync-Logs ({p.syncLogs.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="connection">
          <Card>
            <CardContent className="space-y-4 pt-6">
              <div>
                <Label>Listing-ID auf der Plattform</Label>
                <div className="flex gap-2">
                  <Input
                    value={listingId}
                    onChange={(e) => setListingId(e.target.value)}
                    placeholder="ID des Inserats"
                  />
                  <Button
                    variant="secondary"
                    disabled={listingId === (p.listingId ?? "")}
                    onClick={() => patch({ listingId: listingId || null })}
                  >
                    Speichern
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Credentials</Label>
                <p className="text-xs text-muted-foreground">
                  Werte werden AES-256-GCM verschlüsselt gespeichert. Leer lassen, um einen Wert zu entfernen.
                </p>
                <CredentialEditor
                  existingKeys={p.credentialKeys}
                  onSave={(creds) => patch({ credentials: creds })}
                />
              </div>

              <div className="pt-2">
                <Button variant="outline" onClick={testConnection}>
                  Verbindung testen
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sync">
          <Card>
            <CardContent className="space-y-5 pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-base">Auto-Sync aktivieren</Label>
                  <p className="text-xs text-muted-foreground mt-1">
                    Cron-Endpunkt ruft diese Plattform automatisch auf.
                  </p>
                </div>
                <Switch checked={p.autoSync} onCheckedChange={(v) => patch({ autoSync: v })} />
              </div>

              <div>
                <Label>Auto-Sync Intervall</Label>
                <Select
                  value={String(p.syncIntervalMin)}
                  onValueChange={(v) => patch({ syncIntervalMin: Number(v) })}
                >
                  <SelectTrigger className="w-60"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {INTERVAL_OPTIONS.map((o) => (
                      <SelectItem key={o.value} value={String(o.value)}>{o.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label className="text-base">Welche Daten synchronisieren</Label>
                <div className="space-y-3 mt-3">
                  <SyncToggle
                    label="Texte & Bilder"
                    checked={p.syncContent}
                    onChange={(v) => patch({ syncContent: v })}
                  />
                  <SyncToggle
                    label="Verfügbarkeit"
                    checked={p.syncAvailability}
                    onChange={(v) => patch({ syncAvailability: v })}
                  />
                  <SyncToggle
                    label="Preise"
                    checked={p.syncPricing}
                    onChange={(v) => patch({ syncPricing: v })}
                  />
                  <SyncToggle
                    label="Buchungen importieren"
                    checked={p.syncBookings}
                    onChange={(v) => patch({ syncBookings: v })}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="logs">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="flex gap-3">
                <Select value={logTypeFilter} onValueChange={(v) => v && setLogTypeFilter(v)}>
                  <SelectTrigger className="w-48"><SelectValue placeholder="Typ" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Alle Typen</SelectItem>
                    {Object.entries(typeLabels).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={logStatusFilter} onValueChange={(v) => v && setLogStatusFilter(v)}>
                  <SelectTrigger className="w-48"><SelectValue placeholder="Status" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ALL">Alle Status</SelectItem>
                    <SelectItem value="SUCCESS">Erfolgreich</SelectItem>
                    <SelectItem value="FAILED">Fehler</SelectItem>
                    <SelectItem value="RUNNING">Läuft</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {filteredLogs.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">Keine Einträge.</p>
              ) : (
                <div className="divide-y">
                  {filteredLogs.map((l) => (
                    <div key={l.id} className="py-3 flex items-start gap-3">
                      <span className={logStatusColor[l.status] ?? ""}>
                        {l.status === "SUCCESS" ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-medium">{typeLabels[l.type] ?? l.type}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(l.createdAt).toLocaleString("de-CH")}
                          </span>
                        </div>
                        {l.message && (
                          <p className="text-xs text-muted-foreground mt-1 break-words">{l.message}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </>
  )
}

function SyncToggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm">{label}</span>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  )
}

function CredentialEditor({
  existingKeys,
  onSave,
}: {
  existingKeys: string[]
  onSave: (creds: Record<string, string>) => void
}) {
  const [rows, setRows] = useState<Array<{ key: string; value: string }>>(
    existingKeys.length > 0
      ? existingKeys.map((k) => ({ key: k, value: "" }))
      : [{ key: "apiKey", value: "" }],
  )

  function addRow() {
    setRows((prev) => [...prev, { key: "", value: "" }])
  }

  function updateRow(i: number, patch: Partial<{ key: string; value: string }>) {
    setRows((prev) => prev.map((r, idx) => (idx === i ? { ...r, ...patch } : r)))
  }

  function removeRow(i: number) {
    setRows((prev) => prev.filter((_, idx) => idx !== i))
  }

  function save() {
    const creds: Record<string, string> = {}
    for (const r of rows) {
      if (!r.key) continue
      if (r.value === "" && !existingKeys.includes(r.key)) continue
      creds[r.key] = r.value
    }
    for (const k of existingKeys) {
      if (!rows.find((r) => r.key === k)) creds[k] = ""
    }
    onSave(creds)
  }

  return (
    <div className="space-y-2">
      {rows.map((r, i) => (
        <div key={i} className="flex gap-2">
          <Input
            placeholder="Key (z.B. apiKey, clientId, accessToken)"
            value={r.key}
            onChange={(e) => updateRow(i, { key: e.target.value })}
            className="flex-1"
          />
          <Input
            placeholder={existingKeys.includes(r.key) ? "Wert ist gesetzt — leer lassen zum Behalten" : "Wert"}
            type="password"
            value={r.value}
            onChange={(e) => updateRow(i, { value: e.target.value })}
            className="flex-1"
          />
          <Button size="icon" variant="ghost" onClick={() => removeRow(i)}>×</Button>
        </div>
      ))}
      <div className="flex gap-2 pt-1">
        <Button size="sm" variant="outline" onClick={addRow}>+ Feld</Button>
        <Button size="sm" onClick={save}>Speichern</Button>
      </div>
    </div>
  )
}
