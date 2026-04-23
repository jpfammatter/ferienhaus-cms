"use client"

import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ImagePicker } from "../ImagePicker"

interface HeroModuleProps {
  backgroundImage?: string
  title?: string
  subtitle?: string
  ctaText?: string
  ctaLink?: string
}

export function HeroModuleView({
  backgroundImage = "https://placehold.co/1920x600",
  title = "Willkommen in unserem Ferienhaus",
  subtitle = "Entspannung pur in idyllischer Lage",
  ctaText = "Verfügbarkeit prüfen",
  ctaLink = "#buchung",
}: HeroModuleProps) {
  return (
    <div
      className="relative w-full min-h-[500px] flex items-center justify-center text-center overflow-hidden"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />
      <div className="relative z-10 px-6 py-24 md:py-32 text-white">
        <h1 className="text-4xl md:text-6xl font-bold mb-4 drop-shadow-md tracking-tight">{title}</h1>
        <p className="text-xl md:text-2xl mb-8 drop-shadow-sm text-gray-100">{subtitle}</p>
        <a
          href={ctaLink}
          className="inline-flex items-center justify-center rounded-lg border border-transparent bg-primary px-8 py-3 text-base font-bold text-primary-foreground transition-all duration-300 hover:scale-105 active:scale-95 shadow-lg hover:shadow-primary/50 hover:bg-primary/90"
        >
          {ctaText}
        </a>
      </div>
    </div>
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
        <Label>Überschrift</Label>
        <Input value={props.title ?? ""} onChange={(e) => setProp((p: HeroModuleProps) => (p.title = e.target.value))} />
      </div>
      <div>
        <Label>Untertitel</Label>
        <Input value={props.subtitle ?? ""} onChange={(e) => setProp((p: HeroModuleProps) => (p.subtitle = e.target.value))} />
      </div>
      <div>
        <Label>Button Text</Label>
        <Input value={props.ctaText ?? ""} onChange={(e) => setProp((p: HeroModuleProps) => (p.ctaText = e.target.value))} />
      </div>
      <div>
        <Label>Button Link</Label>
        <Input value={props.ctaLink ?? ""} onChange={(e) => setProp((p: HeroModuleProps) => (p.ctaLink = e.target.value))} />
      </div>
    </div>
  )
}

HeroModule.craft = {
  displayName: "Hero",
  props: {
    backgroundImage: "https://placehold.co/1920x600",
    title: "Willkommen in unserem Ferienhaus",
    subtitle: "Entspannung pur in idyllischer Lage",
    ctaText: "Verfügbarkeit prüfen",
    ctaLink: "#buchung",
  },
  related: { settings: HeroModuleSettings },
}
