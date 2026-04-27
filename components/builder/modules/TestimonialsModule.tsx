"use client"

import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import { Star, Trash2, Plus } from "lucide-react"

type Testimonial = {
  quote: string
  author: string
  meta?: string
  rating?: number
}

interface TestimonialsModuleProps {
  eyebrow?: string
  heading?: string
  items?: Testimonial[]
  anchorId?: string
}

const DEFAULT_ITEMS: Testimonial[] = [
  {
    quote: "Ein Traum von einem Chalet — wir kommen jedes Jahr wieder.",
    author: "Lena & Tobias",
    meta: "Familie aus Zürich · 2026",
    rating: 5,
  },
  {
    quote: "Ruhe, Aussicht und Komfort. Genau, was wir gesucht haben.",
    author: "Sophie M.",
    meta: "Bern · 2025",
    rating: 5,
  },
  {
    quote: "Liebevoll eingerichtet, perfekte Lage zur Piste.",
    author: "Thomas H.",
    meta: "München · 2025",
    rating: 5,
  },
  {
    quote: "Die Sauna nach einem Skitag — unbezahlbar.",
    author: "Andrea K.",
    meta: "Wien · 2025",
    rating: 5,
  },
]

export function TestimonialsModuleView({
  eyebrow = "BEWERTUNGEN",
  heading = "Das sagen unsere Gäste",
  items = DEFAULT_ITEMS,
  anchorId = "bewertungen",
}: TestimonialsModuleProps) {
  return (
    <section id={anchorId} className="public-section public-section--white">
      <div className="public-container">
        <div className="mb-14 text-center">
          {eyebrow && <p className="public-eyebrow mb-3">{eyebrow}</p>}
          {heading && (
            <h2 className="public-heading public-heading--section">{heading}</h2>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-5">
          {items.map((t, i) => (
            <figure
              key={i}
              className="public-card-soft flex flex-col h-full"
              style={{ padding: "1.75rem" }}
            >
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: t.rating ?? 5 }).map((_, k) => (
                  <Star key={k} className="public-rating-star h-4 w-4" />
                ))}
              </div>
              <blockquote
                className="leading-relaxed text-[15px] mb-6 flex-1"
                style={{ color: "var(--public-text-body)" }}
              >
                „{t.quote}"
              </blockquote>
              <figcaption
                className="pt-4"
                style={{ borderTop: "1px solid var(--public-border-slate)" }}
              >
                <p
                  className="font-medium text-sm"
                  style={{ color: "var(--public-text-primary)" }}
                >
                  {t.author}
                </p>
                {t.meta && (
                  <p
                    className="text-xs mt-0.5"
                    style={{ color: "var(--public-text-muted)" }}
                  >
                    {t.meta}
                  </p>
                )}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export function TestimonialsModule(props: TestimonialsModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="cursor-grab">
      <TestimonialsModuleView {...props} />
    </div>
  )
}

function TestimonialsSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({
    props: node.data.props as TestimonialsModuleProps,
  }))
  const items = props.items ?? DEFAULT_ITEMS

  function update(idx: number, patch: Partial<Testimonial>) {
    setProp((p: TestimonialsModuleProps) => {
      const arr = [...(p.items ?? items)]
      arr[idx] = { ...arr[idx], ...patch }
      p.items = arr
    })
  }

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Eyebrow</Label>
        <Input value={props.eyebrow ?? ""} onChange={(e) => setProp((p: TestimonialsModuleProps) => (p.eyebrow = e.target.value))} />
      </div>
      <div>
        <Label>Überschrift</Label>
        <Input value={props.heading ?? ""} onChange={(e) => setProp((p: TestimonialsModuleProps) => (p.heading = e.target.value))} />
      </div>
      <div>
        <Label>Anker-ID</Label>
        <Input value={props.anchorId ?? ""} onChange={(e) => setProp((p: TestimonialsModuleProps) => (p.anchorId = e.target.value))} />
      </div>
      <Label>Bewertungen</Label>
      {items.map((t, i) => (
        <div key={i} className="border rounded p-3 space-y-2">
          <Textarea
            placeholder="Zitat"
            rows={3}
            value={t.quote}
            onChange={(e) => update(i, { quote: e.target.value })}
          />
          <Input
            placeholder="Autor"
            value={t.author}
            onChange={(e) => update(i, { author: e.target.value })}
          />
          <Input
            placeholder="Meta (z.B. Familie aus Zürich · 2026)"
            value={t.meta ?? ""}
            onChange={(e) => update(i, { meta: e.target.value })}
          />
          <Input
            type="number"
            min={1}
            max={5}
            placeholder="Sterne (1-5)"
            value={t.rating ?? 5}
            onChange={(e) => update(i, { rating: Math.max(1, Math.min(5, Number(e.target.value))) })}
          />
          <Button
            size="sm"
            variant="destructive"
            onClick={() =>
              setProp((p: TestimonialsModuleProps) => {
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
          setProp((p: TestimonialsModuleProps) => {
            p.items = [...(p.items ?? items), { quote: "Tolle Erfahrung!", author: "Gast", rating: 5 }]
          })
        }
      >
        <Plus className="h-4 w-4 mr-1" /> Bewertung hinzufügen
      </Button>
    </div>
  )
}

TestimonialsModule.craft = {
  displayName: "Bewertungen",
  props: {
    eyebrow: "BEWERTUNGEN",
    heading: "Das sagen unsere Gäste",
    items: DEFAULT_ITEMS,
    anchorId: "bewertungen",
  },
  related: { settings: TestimonialsSettings },
}
