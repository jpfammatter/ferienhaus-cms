"use client"

import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Trash2, Plus, Check, Mountain, Snowflake, Wifi, Car, Coffee, Sparkles, Heart, MapPin, Sun, TreePine, Star, Bed, Bath, Tv, Utensils, Flame } from "lucide-react"

const ICON_MAP = {
  check: Check,
  mountain: Mountain,
  snowflake: Snowflake,
  wifi: Wifi,
  car: Car,
  coffee: Coffee,
  sparkles: Sparkles,
  heart: Heart,
  pin: MapPin,
  sun: Sun,
  tree: TreePine,
  star: Star,
  bed: Bed,
  bath: Bath,
  tv: Tv,
  utensils: Utensils,
  flame: Flame,
}

type IconName = keyof typeof ICON_MAP

interface ListItem {
  icon?: IconName
  // Backward compat: old saves used emoji string
  legacyIcon?: string
  text: string
}

interface ListModuleProps {
  eyebrow?: string
  heading?: string
  body?: string
  items?: ListItem[]
  ctaText?: string
  ctaLink?: string
  columns?: 1 | 2
  layout?: "section-with-text" | "compact"
  anchorId?: string
}

const DEFAULT_ITEMS: ListItem[] = [
  { icon: "wifi", text: "WLAN inklusive" },
  { icon: "car", text: "Eigener Parkplatz" },
  { icon: "flame", text: "Holzofen / Kamin" },
  { icon: "utensils", text: "Komplett ausgestattete Küche" },
  { icon: "tv", text: "Smart-TV mit Streaming" },
  { icon: "bath", text: "Sauna & Wellness" },
]

const DEFAULTS: Required<ListModuleProps> = {
  eyebrow: "AUSSTATTUNG",
  heading: "Komfort bis ins Detail",
  body: "Alles, was Sie brauchen, damit Sie sich vom ersten Moment an wohlfühlen.",
  items: DEFAULT_ITEMS,
  ctaText: "Komfort entdecken",
  ctaLink: "#galerie",
  columns: 2,
  layout: "section-with-text",
  anchorId: "komfort",
}

export function ListModuleView(props: ListModuleProps) {
  const {
    eyebrow,
    heading,
    body,
    items,
    ctaText,
    ctaLink,
    columns,
    layout,
    anchorId,
  } = { ...DEFAULTS, ...props }

  const renderItems = (
    <ul className={`grid gap-x-8 gap-y-4 ${columns === 2 ? "sm:grid-cols-2" : "grid-cols-1"}`}>
      {items.map((item, i) => {
        const Icon = item.icon ? ICON_MAP[item.icon] : Check
        return (
          <li key={i} className="flex items-start gap-3 text-slate-700">
            <span className="mt-0.5 text-slate-400">
              {item.legacyIcon && !item.icon ? (
                <span className="text-lg">{item.legacyIcon}</span>
              ) : (
                <Icon strokeWidth={1.5} className="h-5 w-5" />
              )}
            </span>
            <span className="text-[15px] leading-relaxed">{item.text}</span>
          </li>
        )
      })}
    </ul>
  )

  if (layout === "compact") {
    return (
      <section id={anchorId} className="w-full py-12 bg-white">
        <div className="max-w-3xl mx-auto px-6 md:px-10">{renderItems}</div>
      </section>
    )
  }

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
              <p className="text-base md:text-lg text-slate-600 leading-relaxed mb-8 whitespace-pre-line">
                {body}
              </p>
            )}
            {ctaText && (
              <a
                href={ctaLink}
                className="inline-flex items-center justify-center rounded-full bg-slate-900 text-white px-6 py-3 text-sm font-medium tracking-wide hover:bg-slate-800 transition-colors"
              >
                {ctaText}
              </a>
            )}
          </div>
          <div className="lg:col-span-7">{renderItems}</div>
        </div>
      </div>
    </section>
  )
}

export function ListModule(props: ListModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="cursor-grab">
      <ListModuleView {...props} />
    </div>
  )
}

function ListModuleSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as ListModuleProps }))
  const items = props.items ?? DEFAULT_ITEMS

  function update(idx: number, patch: Partial<ListItem>) {
    setProp((p: ListModuleProps) => {
      const arr = [...(p.items ?? items)]
      arr[idx] = { ...arr[idx], ...patch }
      p.items = arr
    })
  }

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Layout</Label>
        <Select
          value={props.layout ?? "section-with-text"}
          onValueChange={(v) => v && setProp((p: ListModuleProps) => (p.layout = v as "section-with-text" | "compact"))}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="section-with-text">Section mit Text + Liste</SelectItem>
            <SelectItem value="compact">Kompakt (nur Liste)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {props.layout !== "compact" && (
        <>
          <div>
            <Label>Eyebrow</Label>
            <Input value={props.eyebrow ?? ""} onChange={(e) => setProp((p: ListModuleProps) => (p.eyebrow = e.target.value))} />
          </div>
          <div>
            <Label>Überschrift</Label>
            <Input value={props.heading ?? ""} onChange={(e) => setProp((p: ListModuleProps) => (p.heading = e.target.value))} />
          </div>
          <div>
            <Label>Text</Label>
            <Textarea rows={3} value={props.body ?? ""} onChange={(e) => setProp((p: ListModuleProps) => (p.body = e.target.value))} />
          </div>
          <div>
            <Label>Button-Text (leer = kein Button)</Label>
            <Input value={props.ctaText ?? ""} onChange={(e) => setProp((p: ListModuleProps) => (p.ctaText = e.target.value))} />
          </div>
          <div>
            <Label>Button-Link</Label>
            <Input value={props.ctaLink ?? ""} onChange={(e) => setProp((p: ListModuleProps) => (p.ctaLink = e.target.value))} />
          </div>
        </>
      )}
      <div>
        <Label>Spalten</Label>
        <Select
          value={String(props.columns ?? 2)}
          onValueChange={(v) => v && setProp((p: ListModuleProps) => (p.columns = Number(v) as 1 | 2))}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="1">1 Spalte</SelectItem>
            <SelectItem value="2">2 Spalten</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <Label>Einträge</Label>
      {items.map((item, i) => (
        <div key={i} className="border rounded p-3 space-y-2">
          <div>
            <Label className="text-xs">Icon</Label>
            <Select
              value={item.icon ?? "check"}
              onValueChange={(v) => v && update(i, { icon: v as IconName, legacyIcon: undefined })}
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {Object.keys(ICON_MAP).map((k) => (
                  <SelectItem key={k} value={k}>{k}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Input
            placeholder="Text"
            value={item.text}
            onChange={(e) => update(i, { text: e.target.value })}
          />
          <Button
            size="sm"
            variant="destructive"
            onClick={() =>
              setProp((p: ListModuleProps) => {
                p.items = (p.items ?? items).filter((_, j) => j !== i)
              })
            }
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          setProp((p: ListModuleProps) => {
            p.items = [...(p.items ?? items), { icon: "check", text: "Neuer Eintrag" }]
          })
        }
      >
        <Plus className="h-4 w-4 mr-1" /> Eintrag hinzufügen
      </Button>
      <div>
        <Label>Anker-ID</Label>
        <Input value={props.anchorId ?? ""} onChange={(e) => setProp((p: ListModuleProps) => (p.anchorId = e.target.value))} />
      </div>
    </div>
  )
}

ListModule.craft = {
  displayName: "Liste",
  props: DEFAULTS,
  related: { settings: ListModuleSettings },
}
