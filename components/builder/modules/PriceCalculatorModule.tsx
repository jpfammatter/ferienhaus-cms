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
    <section id={anchorId} className="public-section public-section--white">
      <div className="public-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            {eyebrow && <p className="public-eyebrow mb-4">{eyebrow}</p>}
            {heading && (
              <h2 className="public-heading public-heading--section mb-6">{heading}</h2>
            )}
            {body && <p className="public-body whitespace-pre-line">{body}</p>}
          </div>

          <div className="lg:col-span-7">
            <div className="public-card-soft">
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <Label className="public-label-mini">Anreise</Label>
                  <Input
                    className="mt-1.5 bg-white"
                    type="date"
                    min={today}
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                  />
                </div>
                <div>
                  <Label className="public-label-mini">Abreise</Label>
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
                <Label className="public-label-mini">Gäste</Label>
                <Input
                  className="mt-1.5 bg-white"
                  type="number"
                  min={1}
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                />
              </div>

              {nights > 0 ? (
                <div className="mt-6 public-card-divider pt-5 space-y-2 text-sm">
                  <div
                    className="flex justify-between"
                    style={{ color: "var(--public-text-body)" }}
                  >
                    <span>{nights} Nächte × CHF {pricePerNight.toFixed(0)}</span>
                    <span>CHF {(nights * pricePerNight).toFixed(2)}</span>
                  </div>
                  <div
                    className="flex justify-between"
                    style={{ color: "var(--public-text-muted)" }}
                  >
                    <span>Reinigungsgebühr</span>
                    <span>CHF {cleaningFee.toFixed(2)}</span>
                  </div>
                  {guests > 1 && (
                    <div
                      className="flex justify-between"
                      style={{ color: "var(--public-text-muted)" }}
                    >
                      <span>{guests - 1} Zusatzperson(en)</span>
                      <span>CHF {((guests - 1) * extraPerPerson).toFixed(2)}</span>
                    </div>
                  )}
                  <div
                    className="flex justify-between text-base pt-3 mt-3 public-card-divider"
                    style={{ color: "var(--public-text-primary)" }}
                  >
                    <span className="font-medium">Gesamt</span>
                    <span
                      className="text-xl"
                      style={{
                        fontFamily: "var(--public-font-heading)",
                        fontWeight: 600,
                      }}
                    >
                      CHF {total.toFixed(2)}
                    </span>
                  </div>
                </div>
              ) : (
                <p className="mt-6 public-meta">
                  Wählen Sie Anreise- und Abreisedatum, um den Preis zu berechnen.
                </p>
              )}

              <a
                href={inquireLink}
                className="public-cta public-cta--primary public-cta--lg public-cta--block mt-6"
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
