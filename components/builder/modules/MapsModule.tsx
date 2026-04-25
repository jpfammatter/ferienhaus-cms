"use client"

import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface MapsModuleProps {
  eyebrow?: string
  heading?: string
  body?: string
  address?: string
  zoom?: number
  apiKey?: string
  imageSide?: "left" | "right"
  anchorId?: string
}

const DEFAULTS: Required<MapsModuleProps> = {
  eyebrow: "LAGE",
  heading: "Mitten in der Natur, nah an allem",
  body: "Direkt an der Talstation, fünf Gehminuten zur Piste, zehn Minuten zu Restaurants und Bäckereien. Perfekt für Familien und Paare, die Ruhe und kurze Wege schätzen.",
  address: "3992 Bettmeralp, Schweiz",
  zoom: 14,
  apiKey: "",
  imageSide: "right",
  anchorId: "lage",
}

export function MapsModuleView(props: MapsModuleProps) {
  const { eyebrow, heading, body, address, zoom, apiKey, imageSide, anchorId } = { ...DEFAULTS, ...props }
  const encodedAddress = encodeURIComponent(address)
  const src = apiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodedAddress}&zoom=${zoom}`
    : `https://www.google.com/maps?q=${encodedAddress}&output=embed`

  return (
    <section id={anchorId} className="w-full py-20 md:py-28 bg-stone-50">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div
          className={`grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center ${
            imageSide === "left" ? "lg:[&>*:first-child]:order-2" : ""
          }`}
        >
          <div>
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
              <p className="text-base md:text-lg text-slate-600 leading-relaxed mb-6 whitespace-pre-line">
                {body}
              </p>
            )}
            {address && (
              <p className="text-sm text-slate-500">{address}</p>
            )}
          </div>

          <div className="relative aspect-[5/4] overflow-hidden rounded-2xl ring-1 ring-stone-200">
            <iframe
              src={src}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0"
              title="Karte"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export function MapsModule(props: MapsModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="relative cursor-grab">
      {/* Overlay to catch clicks in the editor so the iframe doesn't swallow them */}
      <div className="absolute inset-0 z-10" />
      <MapsModuleView {...props} />
    </div>
  )
}

function MapsModuleSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as MapsModuleProps }))

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Eyebrow</Label>
        <Input value={props.eyebrow ?? ""} onChange={(e) => setProp((p: MapsModuleProps) => (p.eyebrow = e.target.value))} />
      </div>
      <div>
        <Label>Überschrift</Label>
        <Input value={props.heading ?? ""} onChange={(e) => setProp((p: MapsModuleProps) => (p.heading = e.target.value))} />
      </div>
      <div>
        <Label>Text</Label>
        <Textarea rows={4} value={props.body ?? ""} onChange={(e) => setProp((p: MapsModuleProps) => (p.body = e.target.value))} />
      </div>
      <div>
        <Label>Adresse</Label>
        <Input value={props.address ?? ""} onChange={(e) => setProp((p: MapsModuleProps) => (p.address = e.target.value))} />
      </div>
      <div>
        <Label>Zoom (1–20)</Label>
        <Input
          type="number"
          min={1}
          max={20}
          value={props.zoom ?? 14}
          onChange={(e) => setProp((p: MapsModuleProps) => (p.zoom = Number(e.target.value)))}
        />
      </div>
      <div>
        <Label>Google Maps API Key</Label>
        <Input
          value={props.apiKey ?? ""}
          onChange={(e) => setProp((p: MapsModuleProps) => (p.apiKey = e.target.value))}
          placeholder="AIza... (optional)"
        />
      </div>
      <div>
        <Label>Karte links/rechts</Label>
        <Select
          value={props.imageSide ?? "right"}
          onValueChange={(v) => v && setProp((p: MapsModuleProps) => (p.imageSide = v as "left" | "right"))}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="right">Rechts</SelectItem>
            <SelectItem value="left">Links</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Anker-ID</Label>
        <Input value={props.anchorId ?? ""} onChange={(e) => setProp((p: MapsModuleProps) => (p.anchorId = e.target.value))} />
      </div>
    </div>
  )
}

MapsModule.craft = {
  displayName: "Google Maps",
  props: DEFAULTS,
  related: { settings: MapsModuleSettings },
}
