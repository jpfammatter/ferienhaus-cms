"use client"

import { useMemo, useState } from "react"
import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Trash2, Plus, X } from "lucide-react"
import { ImagePicker } from "../ImagePicker"

type GalleryItem = { url: string; category?: string; caption?: string }

interface SliderModuleProps {
  eyebrow?: string
  heading?: string
  items?: GalleryItem[]
  // Backward compat: support old `images: string[]`
  images?: string[]
  anchorId?: string
}

const DEFAULT_ITEMS: GalleryItem[] = [
  { url: "https://placehold.co/800x600?text=Aussen+1", category: "Aussen" },
  { url: "https://placehold.co/800x600?text=Aussen+2", category: "Aussen" },
  { url: "https://placehold.co/800x600?text=Innen+1", category: "Innen" },
  { url: "https://placehold.co/800x600?text=Innen+2", category: "Innen" },
  { url: "https://placehold.co/800x600?text=Aussicht+1", category: "Aussicht" },
  { url: "https://placehold.co/800x600?text=Aussicht+2", category: "Aussicht" },
]

function normalizeItems(props: SliderModuleProps): GalleryItem[] {
  if (props.items && props.items.length > 0) return props.items
  if (props.images && props.images.length > 0) return props.images.map((url) => ({ url }))
  return DEFAULT_ITEMS
}

export function SliderModuleView(props: SliderModuleProps) {
  const items = normalizeItems(props)
  const { eyebrow, heading, anchorId } = props
  const [active, setActive] = useState<string>("Alle")
  const [lightbox, setLightbox] = useState<number | null>(null)

  const categories = useMemo(() => {
    const set = new Set<string>()
    items.forEach((i) => i.category && set.add(i.category))
    return ["Alle", ...Array.from(set).sort()]
  }, [items])

  const filtered = active === "Alle" ? items : items.filter((i) => i.category === active)

  return (
    <section id={anchorId || "galerie"} className="w-full py-20 md:py-28 bg-stone-50">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="mb-10 flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div>
            {eyebrow && (
              <p className="text-[11px] tracking-[0.25em] uppercase text-slate-500 mb-3">
                {eyebrow}
              </p>
            )}
            {heading && (
              <h2
                className="text-3xl md:text-5xl text-slate-900 tracking-tight"
                style={{ fontFamily: "var(--font-serif), Georgia, serif", fontWeight: 500 }}
              >
                {heading}
              </h2>
            )}
          </div>
          {categories.length > 1 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActive(cat)}
                  className={`rounded-full px-4 py-1.5 text-xs tracking-wide border transition-colors ${
                    active === cat
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
          {filtered.map((item, i) => (
            <button
              key={`${item.url}-${i}`}
              onClick={() => setLightbox(items.indexOf(item))}
              className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-stone-200"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.caption ?? ""}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {item.caption && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-left text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  {item.caption}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      {lightbox !== null && items[lightbox] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-6"
          onClick={() => setLightbox(null)}
        >
          <button
            className="absolute top-6 right-6 text-white/70 hover:text-white"
            onClick={() => setLightbox(null)}
          >
            <X className="h-7 w-7" />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={items[lightbox].url}
            alt=""
            className="max-h-[90vh] max-w-full object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  )
}

export function SliderModule(props: SliderModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="cursor-grab">
      <SliderModuleView {...props} />
    </div>
  )
}

function SliderModuleSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as SliderModuleProps }))
  const items: GalleryItem[] =
    props.items ?? (props.images ? props.images.map((url) => ({ url })) : DEFAULT_ITEMS)

  function update(idx: number, patch: Partial<GalleryItem>) {
    setProp((p: SliderModuleProps) => {
      const arr = [...(p.items ?? items)]
      arr[idx] = { ...arr[idx], ...patch }
      p.items = arr
      delete p.images
    })
  }

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Eyebrow</Label>
        <Input
          value={props.eyebrow ?? ""}
          onChange={(e) => setProp((p: SliderModuleProps) => (p.eyebrow = e.target.value))}
          placeholder="GALERIE"
        />
      </div>
      <div>
        <Label>Überschrift</Label>
        <Input
          value={props.heading ?? ""}
          onChange={(e) => setProp((p: SliderModuleProps) => (p.heading = e.target.value))}
          placeholder="Impressionen"
        />
      </div>
      <div>
        <Label>Anker-ID</Label>
        <Input
          value={props.anchorId ?? ""}
          onChange={(e) => setProp((p: SliderModuleProps) => (p.anchorId = e.target.value))}
          placeholder="galerie"
        />
      </div>
      <Label>Bilder</Label>
      {items.map((item, i) => (
        <div key={i} className="border rounded p-3 space-y-2">
          <ImagePicker
            value={item.url}
            onChange={(url) => update(i, { url })}
          />
          <Input
            placeholder="Kategorie (z.B. Aussen, Innen, Aussicht)"
            value={item.category ?? ""}
            onChange={(e) => update(i, { category: e.target.value })}
          />
          <Input
            placeholder="Bildunterschrift (optional)"
            value={item.caption ?? ""}
            onChange={(e) => update(i, { caption: e.target.value })}
          />
          <Button
            size="sm"
            variant="destructive"
            onClick={() =>
              setProp((p: SliderModuleProps) => {
                p.items = (p.items ?? items).filter((_, j) => j !== i)
                delete p.images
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
          setProp((p: SliderModuleProps) => {
            p.items = [...(p.items ?? items), { url: "https://placehold.co/800x600", category: "" }]
            delete p.images
          })
        }
      >
        <Plus className="h-4 w-4 mr-1" /> Bild hinzufügen
      </Button>
    </div>
  )
}

SliderModule.craft = {
  displayName: "Galerie",
  props: {
    eyebrow: "GALERIE",
    heading: "Impressionen",
    items: DEFAULT_ITEMS,
    anchorId: "galerie",
  },
  related: { settings: SliderModuleSettings },
}
