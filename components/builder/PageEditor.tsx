"use client"

import "@/app/public.css"
import { useState, useCallback, useEffect } from "react"
import { Editor, Frame, Element, useEditor } from "@craftjs/core"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { toast } from "sonner"
import { Save, Eye, PanelLeft } from "lucide-react"
import { RootContainer } from "./RootContainer"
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
import { SettingsPanel } from "./SettingsPanel"
import { ModuleSidebar } from "./ModuleSidebar"
import { RenderNode } from "./RenderNode"
import { Toaster } from "sonner"

const resolver = {
  RootContainer,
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
}

function ContentLoader({ locale }: { locale: string }) {
  const { actions } = useEditor()

  useEffect(() => {
    let cancelled = false
    fetch(`/api/content?locale=${locale}`)
      .then((r) => r.json())
      .then((data) => {
        if (cancelled || !data) return
        try {
          const json = typeof data === "string" ? data : JSON.stringify(data)
          actions.deserialize(json)
        } catch (e) {
          console.error("Konnte Editor-Inhalt nicht laden:", e)
        }
      })
      .catch(() => { /* leer lassen */ })
    return () => { cancelled = true }
  }, [locale, actions])

  return null
}

function SaveButton({ locale }: { locale: string }) {
  const { query } = useEditor()
  const [saving, setSaving] = useState(false)

  const save = useCallback(async () => {
    setSaving(true)
    try {
      const content = query.serialize()
      const res = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale, content: JSON.parse(content) }),
      })
      if (res.ok) toast.success("Gespeichert!")
      else toast.error("Fehler beim Speichern")
    } finally {
      setSaving(false)
    }
  }, [locale, query])

  return (
    <Button onClick={save} disabled={saving}>
      <Save className="h-4 w-4 mr-2" />
      {saving ? "Speichern..." : "Speichern"}
    </Button>
  )
}

export function PageEditor() {
  const [locale, setLocale] = useState<"de" | "en">("de")

  return (
    <div className="flex flex-col h-screen">
      <Toaster />
      <Editor
        resolver={resolver}
        onRender={RenderNode}
        indicator={{
          success: "#0f172a",
          error: "#ef4444",
          thickness: 4,
        }}
      >
        <div className="flex items-center justify-between px-6 py-3 border-b bg-background">
          <div className="flex items-center gap-4">
            <h1 className="font-bold text-lg flex items-center gap-2">
              <PanelLeft className="h-5 w-5" /> Page Editor
            </h1>
            <Tabs value={locale} onValueChange={(v) => setLocale(v as "de" | "en")}>
              <TabsList>
                <TabsTrigger value="de">DE</TabsTrigger>
                <TabsTrigger value="en">EN</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
          <div className="flex gap-3">
            <a
              href={`/${locale}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-medium hover:bg-muted transition-colors"
            >
              <Eye className="h-4 w-4" /> Vorschau
            </a>
            <SaveButton locale={locale} />
          </div>
        </div>

        <ContentLoader key={locale} locale={locale} />

        <div className="flex flex-1 overflow-hidden">
          <ModuleSidebar />

          <div className="flex-1 overflow-auto bg-muted/30">
            <div className="min-h-full bg-white shadow-sm">
              <Frame>
                <Element is={RootContainer} canvas>
                  <HeroModule />
                </Element>
              </Frame>
            </div>
          </div>

          <SettingsPanel />
        </div>
      </Editor>
    </div>
  )
}
