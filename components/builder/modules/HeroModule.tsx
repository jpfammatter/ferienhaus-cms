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
      className="public-hero"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="public-hero-overlay" />

      <div className="public-hero-content">
        {eyebrow && <p className="public-hero-eyebrow mb-5">{eyebrow}</p>}
        <h1 className="public-heading public-heading--hero mb-6" style={{ color: "inherit" }}>
          {title}
        </h1>
        {subtitle && <p className="public-hero-subtitle mb-10">{subtitle}</p>}
        <div className="flex flex-wrap gap-3">
          {primaryCtaText && (
            <a href={primaryCtaLink} className="public-cta public-cta--lg public-cta--light">
              {primaryCtaText}
            </a>
          )}
          {secondaryCtaText && (
            <a href={secondaryCtaLink} className="public-cta public-cta--lg public-cta--ghost">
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
