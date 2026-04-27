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
import { ImagePicker } from "../ImagePicker"

interface SectionModuleProps {
  eyebrow?: string
  heading?: string
  body?: string
  ctaText?: string
  ctaLink?: string
  image?: string
  imageSide?: "left" | "right"
  background?: "white" | "stone"
  anchorId?: string
}

const DEFAULTS: Required<SectionModuleProps> = {
  eyebrow: "ÜBER DAS CHALET",
  heading: "Ihr Rückzugsort in den Alpen",
  body:
    "Ein authentisches, modern eingerichtetes Bergchalet auf 1.950m. Komfortabel für bis zu sechs Personen, mit Holzfeuer, Sauna und einer Aussicht, die jeden Morgen anders ist.",
  ctaText: "Mehr erfahren",
  ctaLink: "#komfort",
  image: "https://placehold.co/900x700",
  imageSide: "right",
  background: "white",
  anchorId: "erlebnis",
}

export function SectionModuleView(props: SectionModuleProps) {
  const {
    eyebrow,
    heading,
    body,
    ctaText,
    ctaLink,
    image,
    imageSide,
    background,
    anchorId,
  } = { ...DEFAULTS, ...props }

  const bg = background === "stone" ? "public-section--soft" : "public-section--white"

  return (
    <section id={anchorId || undefined} className={`public-section ${bg}`}>
      <div className="public-container">
        <div
          className={`grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 items-center ${
            imageSide === "left" ? "md:[&>*:first-child]:order-2" : ""
          }`}
        >
          <div>
            {eyebrow && <p className="public-eyebrow mb-4">{eyebrow}</p>}
            {heading && (
              <h2 className="public-heading public-heading--section mb-6">{heading}</h2>
            )}
            {body && (
              <p className="public-body mb-8 whitespace-pre-line">{body}</p>
            )}
            {ctaText && (
              <a href={ctaLink} className="public-cta public-cta--primary">
                {ctaText}
              </a>
            )}
          </div>
          <div className="relative aspect-[4/5] md:aspect-[5/6] public-image-frame">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt={heading ?? ""} className="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    </section>
  )
}

export function SectionModule(props: SectionModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="cursor-grab">
      <SectionModuleView {...props} />
    </div>
  )
}

function SectionModuleSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as SectionModuleProps }))

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Eyebrow</Label>
        <Input value={props.eyebrow ?? ""} onChange={(e) => setProp((p: SectionModuleProps) => (p.eyebrow = e.target.value))} />
      </div>
      <div>
        <Label>Überschrift</Label>
        <Input value={props.heading ?? ""} onChange={(e) => setProp((p: SectionModuleProps) => (p.heading = e.target.value))} />
      </div>
      <div>
        <Label>Text</Label>
        <Textarea rows={5} value={props.body ?? ""} onChange={(e) => setProp((p: SectionModuleProps) => (p.body = e.target.value))} />
      </div>
      <div>
        <Label>Button-Text (leer = kein Button)</Label>
        <Input value={props.ctaText ?? ""} onChange={(e) => setProp((p: SectionModuleProps) => (p.ctaText = e.target.value))} />
      </div>
      <div>
        <Label>Button-Link</Label>
        <Input value={props.ctaLink ?? ""} onChange={(e) => setProp((p: SectionModuleProps) => (p.ctaLink = e.target.value))} />
      </div>
      <div>
        <Label>Bild</Label>
        <ImagePicker
          value={props.image ?? ""}
          onChange={(url) => setProp((p: SectionModuleProps) => (p.image = url))}
        />
      </div>
      <div>
        <Label>Bild-Seite</Label>
        <Select
          value={props.imageSide ?? "right"}
          onValueChange={(v) => v && setProp((p: SectionModuleProps) => (p.imageSide = v as "left" | "right"))}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="right">Rechts</SelectItem>
            <SelectItem value="left">Links</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Hintergrund</Label>
        <Select
          value={props.background ?? "white"}
          onValueChange={(v) => v && setProp((p: SectionModuleProps) => (p.background = v as "white" | "stone"))}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="white">Weiß</SelectItem>
            <SelectItem value="stone">Sand / Stone</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Anker-ID (für Nav-Links)</Label>
        <Input
          value={props.anchorId ?? ""}
          onChange={(e) => setProp((p: SectionModuleProps) => (p.anchorId = e.target.value))}
          placeholder="z.B. erlebnis"
        />
      </div>
    </div>
  )
}

SectionModule.craft = {
  displayName: "Section (Bild + Text)",
  props: DEFAULTS,
  related: { settings: SectionModuleSettings },
}
