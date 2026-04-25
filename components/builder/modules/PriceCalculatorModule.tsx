"use client"

import { useState } from "react"
import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

interface PriceCalculatorModuleProps {
  eyebrow?: string
  heading?: string
  body?: string
  pricePerNight?: number
  cleaningFee?: number
  extraPerPerson?: number
  anchorId?: string
}

const DEFAULTS: Required<PriceCalculatorModuleProps> = {
  eyebrow: "TRANSPARENTE PREISE",
  heading: "Was kostet Ihr Aufenthalt?",
  body: "Tragen Sie Ihre Wunschdaten ein und sehen Sie sofort den Gesamtpreis — keine versteckten Gebühren.",
  pricePerNight: 150,
  cleaningFee: 80,
  extraPerPerson: 10,
  anchorId: "preise",
}

function diffDays(a: Date, b: Date) {
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24)))
}

export function PriceCalculatorModuleView(props: PriceCalculatorModuleProps) {
  const { eyebrow, heading, body, pricePerNight, cleaningFee, extraPerPerson, anchorId } = {
    ...DEFAULTS,
    ...props,
  }
  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  const [guests, setGuests] = useState(2)

  const today = new Date().toISOString().slice(0, 10)
  const minCheckOut = checkIn
    ? new Date(new Date(checkIn).getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    : today

  const nights = checkIn && checkOut ? diffDays(new Date(checkIn), new Date(checkOut)) : 0
  const total =
    nights > 0 ? nights * pricePerNight + cleaningFee + (guests - 1) * extraPerPerson : 0

  const inquireLink = `#buchung?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`

  return (
    <section id={anchorId} className="w-full py-20 md:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            {eyebrow && (
              <p className="text-[11px] tracking-[0.25em] uppercase text-slate-500 mb-4">
                {eyebrow}
              </p>
            )}
            {heading && (
              <h2
                className="text-3xl md:text-5xl text-slate-900 tracking-tight leading-[1.15] mb-6"
                style={{ fontFamily: "var(--font-serif), Georgia, serif", fontWeight: 500 }}
              >
                {heading}
              </h2>
            )}
            {body && (
              <p className="text-base md:text-lg text-slate-600 leading-relaxed whitespace-pre-line">
                {body}
              </p>
            )}
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-2xl bg-stone-50 p-7 md:p-9">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <Label className="text-xs uppercase tracking-wider text-slate-500">Anreise</Label>
                  <Input
                    className="mt-1.5 bg-white"
                    type="date"
                    min={today}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-xs uppercase tracking-wider text-slate-500">Abreise</Label>
                  <Input
                    className="mt-1.5 bg-white"
                    type="date"
                    min={minCheckOut}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                  />
                </div>
              </div>
              <div className="mb-2">
                <Label className="text-xs uppercase tracking-wider text-slate-500">Gäste</Label>
                <Input
                  className="mt-1.5 bg-white"
                  type="number"
                  min={1}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                />
              </div>

              {nights > 0 ? (
                <div className="mt-6 border-t border-stone-200 pt-5 space-y-2 text-sm">
                  <div className="flex justify-between text-slate-700">
                    <span>{nights} Nächte × CHF {pricePerNight.toFixed(0)}</span>
                    <span>CHF {(nights * pricePerNight).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-slate-500">
                    <span>Reinigungsgebühr</span>
                    <span>CHF {cleaningFee.toFixed(2)}</span>
                  </div>
                  {guests > 1 && (
                    <div className="flex justify-between text-slate-500">
                      <span>{guests - 1} Zusatzperson(en)</span>
                      <span>CHF {((guests - 1) * extraPerPerson).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-base pt-3 mt-3 border-t border-stone-200 text-slate-900">
                    <span className="font-medium">Gesamt</span>
                    <span
                      className="text-xl"
                      style={{ fontFamily: "var(--font-serif), Georgia, serif", fontWeight: 600 }}
                    >
                      CHF {total.toFixed(2)}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="mt-6 text-sm text-slate-500">
                  Wählen Sie Anreise- und Abreisedatum, um den Preis zu berechnen.
                </p>
              )}

              <a
                href={inquireLink}
                className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-slate-900 px-6 py-3.5 text-sm font-medium tracking-wide text-white hover:bg-slate-800 transition-colors"
              >
                Jetzt anfragen
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function PriceCalculatorModule(props: PriceCalculatorModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="cursor-grab">
      <PriceCalculatorModuleView {...props} />
    </div>
  )
}

function PriceCalculatorSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({
    props: node.data.props as PriceCalculatorModuleProps,
  }))

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Eyebrow</Label>
        <Input value={props.eyebrow ?? ""} onChange={(e) => setProp((p: PriceCalculatorModuleProps) => (p.eyebrow = e.target.value))} />
      </div>
      <div>
        <Label>Überschrift</Label>
        <Input value={props.heading ?? ""} onChange={(e) => setProp((p: PriceCalculatorModuleProps) => (p.heading = e.target.value))} />
      </div>
      <div>
        <Label>Text</Label>
        <Textarea rows={4} value={props.body ?? ""} onChange={(e) => setProp((p: PriceCalculatorModuleProps) => (p.body = e.target.value))} />
      </div>
      <div>
        <Label>Preis pro Nacht (CHF)</Label>
        <Input type="number" value={props.pricePerNight ?? 150} onChange={(e) => setProp((p: PriceCalculatorModuleProps) => (p.pricePerNight = Number(e.target.value)))} />
      </div>
      <div>
        <Label>Reinigungsgebühr (CHF)</Label>
        <Input type="number" value={props.cleaningFee ?? 80} onChange={(e) => setProp((p: PriceCalculatorModuleProps) => (p.cleaningFee = Number(e.target.value)))} />
      </div>
      <div>
        <Label>Aufpreis pro Zusatzperson (CHF)</Label>
        <Input type="number" value={props.extraPerPerson ?? 10} onChange={(e) => setProp((p: PriceCalculatorModuleProps) => (p.extraPerPerson = Number(e.target.value)))} />
      </div>
      <div>
        <Label>Anker-ID</Label>
        <Input value={props.anchorId ?? ""} onChange={(e) => setProp((p: PriceCalculatorModuleProps) => (p.anchorId = e.target.value))} />
      </div>
    </div>
  )
}

PriceCalculatorModule.craft = {
  displayName: "Preis-Rechner",
  props: DEFAULTS,
  related: { settings: PriceCalculatorSettings },
}
