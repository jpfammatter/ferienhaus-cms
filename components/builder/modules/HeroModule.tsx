"use client"

import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { ImagePicker } from "../ImagePicker"

interface HeroModuleProps {
  backgroundImage?: string
  eyebrow?: string
  title?: string
  subtitle?: string
  primaryCtaText?: string
  primaryCtaLink?: string
  secondaryCtaText?: string
  secondaryCtaLink?: string
}

const DEFAULTS: Required<HeroModuleProps> = {
  backgroundImage: "https://placehold.co/1920x1200",
  eyebrow: "CHALET IM SCHWEIZER ALPENRAUM",
  title: "Chalet Silberdistel",
  subtitle:
    "Ein authentisches Bergchalet mit Panorama auf die Walliser 4000er. Natur, Komfort und Stille.",
  primaryCtaText: "Verfügbarkeit prüfen",
  primaryCtaLink: "#buchung",
  secondaryCtaText: "Mehr erfahren",
  secondaryCtaLink: "#erlebnis",
}

export function HeroModuleView(props: HeroModuleProps) {
  const {
    backgroundImage,
    eyebrow,
    title,
    subtitle,
    primaryCtaText,
    primaryCtaLink,
    secondaryCtaText,
    secondaryCtaLink,
  } = { ...DEFAULTS, ...props }

  return (
    <section
      className="relative w-full min-h-[88vh] flex items-end overflow-hidden"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-black/20 to-black/70" />

      <div className="relative z-10 w-full max-w-6xl mx-auto px-6 md:px-10 pb-20 md:pb-28 text-white">
        {eyebrow && (
          <p className="mb-5 text-[11px] md:text-xs tracking-[0.25em] uppercase text-white/80">
            {eyebrow}
          </p>
        )}
        <h1
          className="text-5xl md:text-7xl lg:text-8xl tracking-tight leading-[1.05] mb-6 max-w-4xl"
          style={{ fontFamily: "var(--font-serif), Georgia, serif", fontWeight: 500 }}
        >
          {title}
        </h1>
        {subtitle && (
          <p className="text-lg md:text-xl text-white/90 max-w-xl mb-10 leading-relaxed">
            {subtitle}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {primaryCtaText && (
            <a
              href={primaryCtaLink}
              className="inline-flex items-center justify-center rounded-full bg-white text-slate-900 px-7 py-3.5 text-sm font-medium tracking-wide hover:bg-white/90 transition-all"
            >
              {primaryCtaText}
            </a>
          )}
          {secondaryCtaText && (
            <a
              href={secondaryCtaLink}
              className="inline-flex items-center justify-center rounded-full border border-white/40 bg-white/5 backdrop-blur-sm text-white px-7 py-3.5 text-sm font-medium tracking-wide hover:bg-white/15 transition-all"
            >
              {secondaryCtaText}
            </a>
          )}
        </div>
      </div>
    </section>
  )
}

export function HeroModule(props: HeroModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="cursor-grab">
      <HeroModuleView {...props} />
    </div>
  )
}

function HeroModuleSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as HeroModuleProps }))

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Hintergrundbild</Label>
        <ImagePicker
          value={props.backgroundImage ?? ""}
          onChange={(url) => setProp((p: HeroModuleProps) => (p.backgroundImage = url))}
        />
      </div>
      <div>
        <Label>Eyebrow / Kategorie</Label>
        <Input value={props.eyebrow ?? ""} onChange={(e) => setProp((p: HeroModuleProps) => (p.eyebrow = e.target.value))} />
      </div>
      <div>
        <Label>Überschrift</Label>
        <Input value={props.title ?? ""} onChange={(e) => setProp((p: HeroModuleProps) => (p.title = e.target.value))} />
      </div>
      <div>
        <Label>Untertitel</Label>
        <Input value={props.subtitle ?? ""} onChange={(e) => setProp((p: HeroModuleProps) => (p.subtitle = e.target.value))} />
      </div>
      <div>
        <Label>Primär-Button Text</Label>
        <Input value={props.primaryCtaText ?? ""} onChange={(e) => setProp((p: HeroModuleProps) => (p.primaryCtaText = e.target.value))} />
      </div>
      <div>
        <Label>Primär-Button Link</Label>
        <Input value={props.primaryCtaLink ?? ""} onChange={(e) => setProp((p: HeroModuleProps) => (p.primaryCtaLink = e.target.value))} />
      </div>
      <div>
        <Label>Sekundär-Button Text</Label>
        <Input value={props.secondaryCtaText ?? ""} onChange={(e) => setProp((p: HeroModuleProps) => (p.secondaryCtaText = e.target.value))} />
      </div>
      <div>
        <Label>Sekundär-Button Link</Label>
        <Input value={props.secondaryCtaLink ?? ""} onChange={(e) => setProp((p: HeroModuleProps) => (p.secondaryCtaLink = e.target.value))} />
      </div>
    </div>
  )
}

HeroModule.craft = {
  displayName: "Hero",
  props: DEFAULTS,
  related: { settings: HeroModuleSettings },
}
