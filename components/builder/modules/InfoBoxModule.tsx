"use client"

import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Trash2, Plus, Mountain, Snowflake, Wifi, Car, Coffee, Sparkles, Heart, MapPin, Sun, TreePine, Star, Bed, Bath, Tv, Utensils, Flame } from "lucide-react"

const ICON_MAP = {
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

interface InfoItem {
  icon: IconName
  title: string
  text: string
}

interface InfoBoxModuleProps {
  eyebrow?: string
  heading?: string
  items?: InfoItem[]
  columns?: 2 | 3 | 4
}

const DEFAULT_ITEMS: InfoItem[] = [
  { icon: "mountain", title: "Bergpanorama", text: "Direkter Blick auf die Walliser 4000er." },
  { icon: "snowflake", title: "Ski in / Ski out", text: "Pisten direkt vor der Haustür im Winter." },
  { icon: "sparkles", title: "Komplett ausgestattet", text: "Hochwertig eingerichtet, sofort wohnlich." },
  { icon: "heart", title: "Privatsphäre", text: "Ruhig gelegen, abseits vom Trubel." },
]

const colsClass: Record<number, string> = {
  2: "md:grid-cols-2",
  3: "md:grid-cols-3",
  4: "md:grid-cols-4",
}

export function InfoBoxModuleView({
  eyebrow,
  heading,
  items = DEFAULT_ITEMS,
  columns = 4,
}: InfoBoxModuleProps) {
  return (
    <section className="w-full py-20 md:py-24 bg-white">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        {(eyebrow || heading) && (
          <div className="mb-12 text-center">
            {eyebrow && (
              <p className="text-[11px] tracking-[0.25em] uppercase text-slate-500 mb-3">
                {eyebrow}
              </p>
            )}
            {heading && (
              <h2
                className="text-3xl md:text-4xl text-slate-900"
                style={{ fontFamily: "var(--font-serif), Georgia, serif", fontWeight: 500 }}
              >
                {heading}
              </h2>
            )}
          </div>
        )}
        <div className={`grid gap-10 md:gap-12 grid-cols-1 sm:grid-cols-2 ${colsClass[columns]}`}>
          {items.map((item, i) => {
            const Icon = ICON_MAP[item.icon] ?? Mountain
            return (
              <div key={i} className="flex flex-col items-center text-center">
                <div className="mb-5 flex h-12 w-12 items-center justify-center text-slate-700">
                  <Icon strokeWidth={1.4} className="h-9 w-9" />
                </div>
                <h3 className="font-medium text-base text-slate-900 mb-2 tracking-wide">
                  {item.title}
                </h3>
                <p className="text-sm text-slate-500 leading-relaxed max-w-[18rem]">
                  {item.text}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function InfoBoxModule(props: InfoBoxModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="cursor-grab">
      <InfoBoxModuleView {...props} />
    </div>
  )
}

function InfoBoxSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as InfoBoxModuleProps }))
  const items = props.items ?? []

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Eyebrow (optional)</Label>
        <Input
          value={props.eyebrow ?? ""}
          onChange={(e) => setProp((p: InfoBoxModuleProps) => (p.eyebrow = e.target.value))}
          placeholder="Was Sie erwartet"
        />
      </div>
      <div>
        <Label>Überschrift (optional)</Label>
        <Input
          value={props.heading ?? ""}
          onChange={(e) => setProp((p: InfoBoxModuleProps) => (p.heading = e.target.value))}
        />
      </div>
      <div>
        <Label>Spalten</Label>
        <Input
          type="number"
          min={2}
          max={4}
          value={props.columns ?? 4}
          onChange={(e) => setProp((p: InfoBoxModuleProps) => (p.columns = Number(e.target.value) as 2 | 3 | 4))}
        />
      </div>
      <Label>Einträge</Label>
      {items.map((item, i) => (
        <div key={i} className="border rounded p-3 space-y-2">
          <div>
            <Label className="text-xs">Icon</Label>
            <Select
              value={item.icon}
              onValueChange={(v) => {
                if (!v) return
                setProp((p: InfoBoxModuleProps) => {
                  const arr = [...(p.items ?? [])]
                  arr[i] = { ...arr[i], icon: v as IconName }
                  p.items = arr
                })
              }}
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
            placeholder="Titel"
            value={item.title}
            onChange={(e) =>
              setProp((p: InfoBoxModuleProps) => {
                const arr = [...(p.items ?? [])]
                arr[i] = { ...arr[i], title: e.target.value }
                p.items = arr
              })
            }
          />
          <Input
            placeholder="Beschreibung"
            value={item.text}
            onChange={(e) =>
              setProp((p: InfoBoxModuleProps) => {
                const arr = [...(p.items ?? [])]
                arr[i] = { ...arr[i], text: e.target.value }
                p.items = arr
              })
            }
          />
          <Button
            size="sm"
            variant="destructive"
            onClick={() => setProp((p: InfoBoxModuleProps) => {
              p.items = (p.items ?? []).filter((_, j) => j !== i)
            })}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          setProp((p: InfoBoxModuleProps) => {
            p.items = [...(p.items ?? []), { icon: "star", title: "Feature", text: "Beschreibung" }]
          })
        }
      >
        <Plus className="h-4 w-4 mr-1" /> Eintrag hinzufügen
      </Button>
    </div>
  )
}

InfoBoxModule.craft = {
  displayName: "Feature-Reihe",
  props: {
    eyebrow: "WAS SIE ERWARTET",
    heading: "",
    items: DEFAULT_ITEMS,
    columns: 4,
  },
  related: { settings: InfoBoxSettings },
}
