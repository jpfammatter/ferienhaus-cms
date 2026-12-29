"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast, Toaster } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { WEEKDAYS_DE } from "@/lib/bookingRules"
import type { Settings } from "@prisma/client"

type FormState = Omit<Settings, "id" | "updatedAt">

export function SettingsForm({ initial }: { initial: Settings }) {
  const router = useRouter()
  const { id: _id, updatedAt: _updatedAt, ...rest } = initial
  void _id; void _updatedAt
  const [form, setForm] = useState<FormState>(rest as FormState)
  const [saving, setSaving] = useState(false)

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }))
  }

  async function save() {
    setSaving(true)
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (res.ok) {
        toast.success("Einstellungen gespeichert")
        router.refresh()
      } else {
        const body = await res.json().catch(() => null)
        toast.error(typeof body?.error === "string" ? body.error : "Fehler beim Speichern")
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Toaster />
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList>
          <TabsTrigger value="general">Allgemein</TabsTrigger>
          <TabsTrigger value="header-footer">Header / Footer</TabsTrigger>
          <TabsTrigger value="booking">Buchung</TabsTrigger>
          <TabsTrigger value="pricing">Preise</TabsTrigger>
          <TabsTrigger value="contact">Kontakt</TabsTrigger>
          <TabsTrigger value="payment">Zahlung / QR</TabsTrigger>
          <TabsTrigger value="theme">Theme</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
        </TabsList>

        <TabsContent value="general">
          <Card>
            <CardHeader><CardTitle>Allgemeine Einstellungen</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Field label="Seitenname" value={form.siteName} onChange={(v) => set("siteName", v)} />
              <Field label="Untertitel" value={form.siteSubtitle} onChange={(v) => set("siteSubtitle", v)} />
              <NumberField label="Min. Nächte" value={form.minNights} onChange={(v) => set("minNights", v)} />
              <NumberField label="Max. Gäste" value={form.maxGuests} onChange={(v) => set("maxGuests", v)} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="header-footer">
          <Card>
            <CardHeader><CardTitle>Header</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Field
                label="Logo-Text (leer = Seitenname)"
                value={form.headerLogoText}
                onChange={(v) => set("headerLogoText", v)}
                placeholder={form.siteName}
              />
              <Field
                label="Button-Beschriftung"
                value={form.headerCtaLabel}
                onChange={(v) => set("headerCtaLabel", v)}
              />
              <Field
                label="Button-Link"
                value={form.headerCtaLink}
                onChange={(v) => set("headerCtaLink", v)}
                placeholder="#buchung"
              />
            </CardContent>
          </Card>
          <Card className="mt-6">
            <CardHeader><CardTitle>Footer</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Beschreibung</Label>
                <textarea
                  value={form.footerDescription}
                  onChange={(e) => set("footerDescription", e.target.value)}
                  rows={4}
                  className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Kurzer Text, der im Footer neben dem Seitennamen angezeigt wird.
                </p>
              </div>
              <Field
                label="Copyright-Zeile (leer = automatisch)"
                value={form.footerCopyright}
                onChange={(v) => set("footerCopyright", v)}
                placeholder={`© ${new Date().getFullYear()} ${form.siteName}. Alle Rechte vorbehalten.`}
              />
              <p className="text-xs text-muted-foreground">
                Kontakt-Angaben (E-Mail, Telefon, Adresse) werden aus den Tabs „Kontakt" und „Zahlung / QR" übernommen.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="booking">
          <Card>
            <CardHeader><CardTitle>Buchungsmodus</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Modus</Label>
                <Select
                  value={form.bookingMode}
                  onValueChange={(v) => set("bookingMode", v as "FLEXIBLE" | "WEEKLY")}
                >
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FLEXIBLE">Flexibel (tageweise)</SelectItem>
                    <SelectItem value="WEEKLY">Nur wöchentlich (z.B. Sa–Sa)</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">
                  Im wöchentlichen Modus dürfen Gäste nur an dem gewählten Wochentag an- und abreisen; der Aufenthalt muss ein Vielfaches von 7 Nächten sein.
                </p>
              </div>
              {form.bookingMode === "WEEKLY" && (
                <div>
                  <Label>Wechseltag</Label>
                  <Select
                    value={String(form.weeklyCheckInDay)}
                    onValueChange={(v) => set("weeklyCheckInDay", Number(v))}
                  >
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {WEEKDAYS_DE.map((w) => (
                        <SelectItem key={w.value} value={String(w.value)}>{w.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing">
          <Card>
            <CardHeader><CardTitle>Preise</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <NumberField label="Preis pro Nacht (CHF)" value={form.pricePerNight} onChange={(v) => set("pricePerNight", v)} step={0.01} />
              <NumberField label="Reinigungsgebühr (CHF)" value={form.cleaningFee} onChange={(v) => set("cleaningFee", v)} step={0.01} />
              <NumberField label="Aufpreis pro Zusatzperson (CHF)" value={form.extraPerPerson} onChange={(v) => set("extraPerPerson", v)} step={0.01} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contact">
          <Card>
            <CardHeader><CardTitle>Kontakt</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Field label="E-Mail" value={form.contactEmail} onChange={(v) => set("contactEmail", v)} />
              <Field label="Telefon" value={form.contactPhone} onChange={(v) => set("contactPhone", v)} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payment">
          <Card>
            <CardHeader><CardTitle>Zahlungs­empfänger (für QR-Rechnung)</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <Field label="Name / Firma" value={form.ownerName} onChange={(v) => set("ownerName", v)} />
              <Field label="Strasse + Nr." value={form.ownerStreet} onChange={(v) => set("ownerStreet", v)} />
              <div className="grid grid-cols-3 gap-3">
                <Field label="PLZ" value={form.ownerZip} onChange={(v) => set("ownerZip", v)} />
                <div className="col-span-2"><Field label="Ort" value={form.ownerCity} onChange={(v) => set("ownerCity", v)} /></div>
              </div>
              <Field label="Land (ISO 2)" value={form.ownerCountry} onChange={(v) => set("ownerCountry", v.toUpperCase())} />
              <Field label="IBAN (CH oder QR-IBAN)" value={form.iban} onChange={(v) => set("iban", v.replace(/\s/g, "").toUpperCase())} placeholder="CH93..." />
              <NumberField label="Zahlungsfrist (Tage)" value={form.paymentDueDays} onChange={(v) => set("paymentDueDays", v)} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="theme">
          <Card>
            <CardHeader><CardTitle>Theme</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <ColorField label="Primärfarbe" value={form.primaryColor} onChange={(v) => set("primaryColor", v)} />
              <ColorField label="Akzentfarbe" value={form.accentColor} onChange={(v) => set("accentColor", v)} />
              <Field label="Border Radius (z.B. 0.5rem)" value={form.borderRadius} onChange={(v) => set("borderRadius", v)} />
              <Field label="Schriftart" value={form.fontFamily} onChange={(v) => set("fontFamily", v)} placeholder="Geist, Inter, …" />
              <p className="text-xs text-muted-foreground">
                Farben können als CSS-Wert eingegeben werden (oklch, hex, hsl, rgb).
                Die Eingabe via Color-Picker setzt automatisch einen Hex-Wert.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features">
          <Card>
            <CardHeader><CardTitle>Features</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <Label className="text-base">Channel Manager</Label>
                  <p className="text-xs text-muted-foreground mt-1 max-w-md">
                    Verbinde externe Buchungsplattformen (Airbnb, Booking.com, VRBO).
                    Wenn deaktiviert: Channels-Bereich, Auto-Sync und Konflikt-Warnungen sind ausgeblendet.
                  </p>
                </div>
                <Switch
                  checked={form.channelsEnabled}
                  onCheckedChange={(v) => set("channelsEnabled", v)}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-6 flex justify-end">
        <Button onClick={save} disabled={saving}>
          {saving ? "Speichern..." : "Speichern"}
        </Button>
      </div>
    </>
  )
}

function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div>
      <Label>{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} />
    </div>
  )
}

function NumberField({ label, value, onChange, step }: { label: string; value: number; onChange: (v: number) => void; step?: number }) {
  return (
    <div>
      <Label>{label}</Label>
      <Input type="number" step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  )
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  const isHex = /^#[0-9a-fA-F]{6}$/.test(value)
  return (
    <div>
      <Label>{label}</Label>
      <div className="flex gap-2">
        <input
          type="color"
          value={isHex ? value : "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className="w-12 h-10 rounded border"
        />
        <Input value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
    </div>
  )
}
