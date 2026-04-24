"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast, Toaster } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import { Trash2 } from "lucide-react"
import type { PricingConfig } from "@prisma/client"

type Seasonal = { from: string; to: string; pricePerNight: number }

type FormState = {
  basePrice: number
  cleaningFee: number
  extraGuestFee: number
  extraGuestAfter: number
  currency: string
  minStay: number
  seasonalPrices: Seasonal[]
}

export function PricingConfigForm({ initial }: { initial: PricingConfig }) {
  const router = useRouter()
  const [form, setForm] = useState<FormState>({
    basePrice: initial.basePrice,
    cleaningFee: initial.cleaningFee,
    extraGuestFee: initial.extraGuestFee,
    extraGuestAfter: initial.extraGuestAfter,
    currency: initial.currency,
    minStay: initial.minStay,
    seasonalPrices: Array.isArray(initial.seasonalPrices) ? (initial.seasonalPrices as unknown as Seasonal[]) : [],
  })
  const [saving, setSaving] = useState(false)

  function set<K extends keyof FormState>(k: K, v: FormState[K]) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  function addSeasonal() {
    set("seasonalPrices", [
      ...form.seasonalPrices,
      { from: "", to: "", pricePerNight: form.basePrice },
    ])
  }

  function updateSeasonal(i: number, patch: Partial<Seasonal>) {
    set(
      "seasonalPrices",
      form.seasonalPrices.map((s, idx) => (idx === i ? { ...s, ...patch } : s)),
    )
  }

  function removeSeasonal(i: number) {
    set("seasonalPrices", form.seasonalPrices.filter((_, idx) => idx !== i))
  }

  async function save() {
    setSaving(true)
    try {
      const res = await fetch("/api/pricing", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })
      if (!res.ok) { toast.error("Fehler beim Speichern"); return }
      toast.success("Gespeichert")
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Toaster />
      <div className="space-y-6">
        <Card>
          <CardContent className="pt-6 space-y-4">
            <h2 className="font-semibold">Basispreise</h2>
            <div className="grid grid-cols-2 gap-4">
              <NumberField label="Preis pro Nacht" value={form.basePrice} step={0.01} onChange={(v) => set("basePrice", v)} />
              <NumberField label="Reinigungsgebühr" value={form.cleaningFee} step={0.01} onChange={(v) => set("cleaningFee", v)} />
              <NumberField label="Zusatzkosten pro Person" value={form.extraGuestFee} step={0.01} onChange={(v) => set("extraGuestFee", v)} />
              <NumberField label="Ab wievielter Person" value={form.extraGuestAfter} onChange={(v) => set("extraGuestAfter", v)} />
              <NumberField label="Mindestaufenthalt (Nächte)" value={form.minStay} onChange={(v) => set("minStay", v)} />
              <div>
                <Label>Währung (ISO 4217)</Label>
                <Input
                  value={form.currency}
                  maxLength={3}
                  onChange={(e) => set("currency", e.target.value.toUpperCase())}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Saisonpreise</h2>
              <Button size="sm" variant="outline" onClick={addSeasonal}>+ Zeile</Button>
            </div>
            {form.seasonalPrices.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Keine Saisonpreise definiert — Basispreis gilt für das ganze Jahr.
              </p>
            ) : (
              <div className="space-y-2">
                {form.seasonalPrices.map((s, i) => (
                  <div key={i} className="grid grid-cols-[1fr_1fr_1fr_auto] gap-2 items-end">
                    <div>
                      <Label className="text-xs">Von</Label>
                      <Input type="date" value={s.from} onChange={(e) => updateSeasonal(i, { from: e.target.value })} />
                    </div>
                    <div>
                      <Label className="text-xs">Bis</Label>
                      <Input type="date" value={s.to} onChange={(e) => updateSeasonal(i, { to: e.target.value })} />
                    </div>
                    <div>
                      <Label className="text-xs">Preis / Nacht</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={s.pricePerNight}
                        onChange={(e) => updateSeasonal(i, { pricePerNight: Number(e.target.value) })}
                      />
                    </div>
                    <Button size="icon" variant="ghost" onClick={() => removeSeasonal(i)} className="text-destructive">
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button disabled={saving} onClick={save}>
            {saving ? "Speichern…" : "Speichern"}
          </Button>
        </div>
      </div>
    </>
  )
}

function NumberField({
  label,
  value,
  onChange,
  step,
}: {
  label: string
  value: number
  onChange: (v: number) => void
  step?: number
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Input type="number" step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  )
}
