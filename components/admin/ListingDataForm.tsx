"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast, Toaster } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ImagePicker } from "@/components/builder/ImagePicker"
import type { ListingData } from "@prisma/client"

const AMENITIES = [
  "WLAN",
  "Parkplatz",
  "Küche",
  "Waschmaschine",
  "Geschirrspüler",
  "TV",
  "Heizung",
  "Balkon / Terrasse",
  "Garten",
  "Bettwäsche",
  "Handtücher",
  "Haustiere erlaubt",
  "Raucher erlaubt",
  "Rollstuhlgerecht",
  "Skiraum",
]

type Image = { url: string; caption: string; order: number }

type FormState = {
  title: string
  description: string
  amenities: string[]
  houseRules: string
  images: Image[]
}

function initialForm(l: ListingData | null): FormState {
  return {
    title: l?.title ?? "",
    description: l?.description ?? "",
    amenities: (l?.amenities as string[] | null) ?? [],
    houseRules: l?.houseRules ?? "",
    images: ((l?.images as Image[] | null) ?? []).slice().sort((a, b) => a.order - b.order),
  }
}

export function ListingDataForm({
  initialDe,
  initialEn,
}: {
  initialDe: ListingData | null
  initialEn: ListingData | null
}) {
  const [de, setDe] = useState<FormState>(initialForm(initialDe))
  const [en, setEn] = useState<FormState>(initialForm(initialEn))
  const [locale, setLocale] = useState<"de" | "en">("de")
  const [saving, setSaving] = useState(false)
  const router = useRouter()

  const form = locale === "de" ? de : en
  const setForm = locale === "de" ? setDe : setEn

  function update<K extends keyof FormState>(key: K, val: FormState[K]) {
    setForm((f) => ({ ...f, [key]: val }))
  }

  function toggleAmenity(a: string) {
    update(
      "amenities",
      form.amenities.includes(a) ? form.amenities.filter((x) => x !== a) : [...form.amenities, a],
    )
  }

  function addImage(url: string) {
    update("images", [...form.images, { url, caption: "", order: form.images.length }])
  }

  function updateImage(i: number, patch: Partial<Image>) {
    update("images", form.images.map((img, idx) => (idx === i ? { ...img, ...patch } : img)))
  }

  function removeImage(i: number) {
    update("images", form.images.filter((_, idx) => idx !== i).map((img, idx) => ({ ...img, order: idx })))
  }

  function moveImage(i: number, dir: -1 | 1) {
    const j = i + dir
    if (j < 0 || j >= form.images.length) return
    const next = form.images.slice()
    ;[next[i], next[j]] = [next[j], next[i]]
    update("images", next.map((img, idx) => ({ ...img, order: idx })))
  }

  async function save(syncAfter: boolean) {
    setSaving(true)
    try {
      const res = await fetch("/api/listing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, ...form }),
      })
      if (!res.ok) { toast.error("Fehler beim Speichern"); return }
      toast.success("Gespeichert")
      router.refresh()

      if (syncAfter) {
        const platforms = await fetch("/api/channels").then((r) => r.json()).catch(() => [])
        if (Array.isArray(platforms) && platforms.length > 0) {
          const results = await Promise.all(
            platforms
              .filter((p: { isActive: boolean; syncContent: boolean }) => p.isActive && p.syncContent)
              .map((p: { id: string }) =>
                fetch(`/api/channels/${p.id}/sync`, { method: "POST" }).then((r) => r.json()).catch(() => null),
              ),
          )
          const ok = results.filter((r) => r && !r.error).length
          toast.message(`${ok} Plattform(en) synchronisiert`)
        } else {
          toast.message("Keine aktiven Plattformen zum Sync vorhanden")
        }
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Toaster />
      <Tabs value={locale} onValueChange={(v) => setLocale(v as "de" | "en")}>
        <TabsList className="mb-4">
          <TabsTrigger value="de">Deutsch</TabsTrigger>
          <TabsTrigger value="en">English</TabsTrigger>
        </TabsList>

        <TabsContent value={locale}>
          <div className="space-y-6">
            <Card>
              <CardContent className="pt-6 space-y-4">
                <h2 className="font-semibold">Texte</h2>
                <div>
                  <Label>Inserat-Titel</Label>
                  <Input value={form.title} onChange={(e) => update("title", e.target.value)} />
                </div>
                <div>
                  <Label>Beschreibung</Label>
                  <Textarea
                    value={form.description}
                    onChange={(e) => update("description", e.target.value)}
                    rows={8}
                  />
                </div>
                <div>
                  <Label>Hausregeln</Label>
                  <Textarea
                    value={form.houseRules}
                    onChange={(e) => update("houseRules", e.target.value)}
                    rows={4}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-3">
                <h2 className="font-semibold">Ausstattung</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {AMENITIES.map((a) => (
                    <label key={a} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.amenities.includes(a)}
                        onChange={() => toggleAmenity(a)}
                      />
                      {a}
                    </label>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold">Bilder</h2>
                  <span className="text-xs text-muted-foreground">
                    Werden an alle aktiven Plattformen gesendet
                  </span>
                </div>

                <div className="space-y-3">
                  {form.images.map((img, i) => (
                    <div key={i} className="flex gap-3 items-start border rounded-md p-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={img.url} alt="" className="w-24 h-24 object-cover rounded border" />
                      <div className="flex-1 space-y-2">
                        <Input
                          placeholder="Bildunterschrift"
                          value={img.caption}
                          onChange={(e) => updateImage(i, { caption: e.target.value })}
                        />
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost" onClick={() => moveImage(i, -1)} disabled={i === 0}>↑</Button>
                          <Button size="sm" variant="ghost" onClick={() => moveImage(i, 1)} disabled={i === form.images.length - 1}>↓</Button>
                          <Button size="sm" variant="destructive" onClick={() => removeImage(i)}>Entfernen</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="pt-2">
                  <Label>Bild hinzufügen</Label>
                  <ImagePicker value="" onChange={addImage} />
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end gap-3">
              <Button variant="outline" disabled={saving} onClick={() => save(false)}>
                {saving ? "Speichern…" : "Nur speichern"}
              </Button>
              <Button disabled={saving} onClick={() => save(true)}>
                {saving ? "Speichern…" : "Speichern + an Plattformen senden"}
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </>
  )
}
