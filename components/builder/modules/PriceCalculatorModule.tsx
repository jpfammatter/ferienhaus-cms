"use client"

import { useState } from "react"
import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface PriceCalculatorModuleProps {
  pricePerNight?: number
  cleaningFee?: number
  extraPerPerson?: number
  title?: string
}

function diffDays(a: Date, b: Date) {
  return Math.max(0, Math.round((b.getTime() - a.getTime()) / (1000 * 60 * 60 * 24)))
}

export function PriceCalculatorModuleView({
  pricePerNight = 150,
  cleaningFee = 80,
  extraPerPerson = 10,
  title = "Preisrechner",
}: PriceCalculatorModuleProps) {
  const [checkIn, setCheckIn] = useState("")
  const [checkOut, setCheckOut] = useState("")
  const [guests, setGuests] = useState(2)

  const today = new Date().toISOString().slice(0, 10)
  const minCheckOut = checkIn
    ? new Date(new Date(checkIn).getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
    : today

  const nights = checkIn && checkOut ? diffDays(new Date(checkIn), new Date(checkOut)) : 0
  const total = nights > 0
    ? nights * pricePerNight + cleaningFee + (guests - 1) * extraPerPerson
    : 0

  const inquireLink = `#buchung?checkIn=${checkIn}&checkOut=${checkOut}&guests=${guests}`

  return (
    <Card className="max-w-md mx-auto shadow-xl shadow-black/5 border-gray-100 rounded-2xl">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Anreise</Label>
            <Input type="date" min={today} value={checkIn} onChange={(e) => setCheckIn(e.target.value)} />
          </div>
          <div>
            <Label>Abreise</Label>
            <Input type="date" min={minCheckOut} value={checkOut} onChange={(e) => setCheckOut(e.target.value)} />
          </div>
        </div>
        <div>
          <Label>Gäste</Label>
          <Input
            type="number"
            min={1}
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
          />
        </div>
        {nights > 0 && (
          <div className="border-t pt-4 space-y-1 text-sm">
            <div className="flex justify-between">
              <span>{nights} Nächte × CHF {pricePerNight}</span>
              <span>CHF {(nights * pricePerNight).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Reinigungsgebühr</span>
              <span>CHF {cleaningFee.toFixed(2)}</span>
            </div>
            {guests > 1 && (
              <div className="flex justify-between text-muted-foreground">
                <span>{guests - 1} Zusatzperson(en)</span>
                <span>CHF {((guests - 1) * extraPerPerson).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-base border-t pt-2 mt-2">
              <span>Gesamt</span>
              <span>CHF {total.toFixed(2)}</span>
            </div>
          </div>
        )}
        <a
          href={inquireLink}
          className="inline-flex w-full items-center justify-center rounded-lg bg-primary px-4 py-3 text-base font-bold text-primary-foreground transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-md hover:shadow-primary/50 hover:bg-primary/90 mt-2"
        >
          Jetzt anfragen
        </a>
      </CardContent>
    </Card>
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
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as PriceCalculatorModuleProps }))

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Titel</Label>
        <Input value={props.title ?? ""} onChange={(e) => setProp((p: PriceCalculatorModuleProps) => (p.title = e.target.value))} />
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
    </div>
  )
}

PriceCalculatorModule.craft = {
  displayName: "Preis-Rechner",
  props: { pricePerNight: 150, cleaningFee: 80, extraPerPerson: 10, title: "Preisrechner" },
  related: { settings: PriceCalculatorSettings },
}
