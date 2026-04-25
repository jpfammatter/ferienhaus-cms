"use client"

import { useEditor } from "@craftjs/core"
import {
  TextModule,
  ImageModule,
  SliderModule,
  ListModule,
  MapsModule,
  PriceCalculatorModule,
  ContactFormModule,
  HeroModule,
  InfoBoxModule,
  SectionModule,
  TestimonialsModule,
} from "./modules"

const modules = [
  { label: "Hero", emoji: "🏠", component: HeroModule },
  { label: "Section (Bild+Text)", emoji: "📰", component: SectionModule },
  { label: "Feature-Reihe", emoji: "✨", component: InfoBoxModule },
  { label: "Galerie", emoji: "🎠", component: SliderModule },
  { label: "Bewertungen", emoji: "⭐", component: TestimonialsModule },
  { label: "Text", emoji: "📝", component: TextModule },
  { label: "Bild", emoji: "🖼️", component: ImageModule },
  { label: "Liste", emoji: "📋", component: ListModule },
  { label: "Google Maps", emoji: "🗺️", component: MapsModule },
  { label: "Preis-Rechner", emoji: "🧮", component: PriceCalculatorModule },
  { label: "Kontaktformular", emoji: "📬", component: ContactFormModule },
]

export function ModuleSidebar() {
  const { connectors } = useEditor()

  return (
    <aside className="w-52 border-r bg-background overflow-y-auto p-3 space-y-1">
      <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
        Module
      </p>
      {modules.map(({ label, emoji, component: Component }) => (
        <div
          key={label}
          ref={(ref) => {
            if (ref) connectors.create(ref, <Component />)
          }}
          className="flex items-center gap-2 px-3 py-2 rounded-md cursor-grab hover:bg-muted transition-colors text-sm font-medium select-none"
        >
          <span>{emoji}</span>
          <span>{label}</span>
        </div>
      ))}
    </aside>
  )
}
