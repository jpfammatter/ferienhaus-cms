"use client"

import dynamic from "next/dynamic"
import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

const RichTextEditor = dynamic(
  () => import("../RichTextEditor").then((m) => m.RichTextEditor),
  {
    ssr: false,
    loading: () => (
      <div className="rounded border border-input bg-background px-3 py-2 text-sm text-muted-foreground">
        Editor wird geladen…
      </div>
    ),
  },
)

interface TextModuleProps {
  text?: string
  fontSize?: string
  color?: string
  align?: "left" | "center" | "right"
  fontWeight?: "normal" | "bold"
}

const DEFAULT_TEXT = "<p>Ihr Text hier…</p>"

function looksLikeHtml(value: string): boolean {
  return /<[a-z][\s\S]*>/i.test(value)
}

export function TextModuleView({
  text = DEFAULT_TEXT,
  fontSize = "16",
  color = "#000000",
  align = "left",
  fontWeight = "normal",
}: TextModuleProps) {
  const html = looksLikeHtml(text) ? text : `<p>${text}</p>`

  return (
    <div
      className="rich-text-content"
      style={{
        fontSize: `${fontSize}px`,
        color,
        textAlign: align,
        fontWeight,
        padding: "8px",
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  )
}

export function TextModule(props: TextModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="cursor-grab">
      <TextModuleView {...props} />
    </div>
  )
}

function TextModuleSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as TextModuleProps }))

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label className="mb-2 block">Text</Label>
        <RichTextEditor
          value={props.text ?? DEFAULT_TEXT}
          onChange={(html) => setProp((p: TextModuleProps) => (p.text = html))}
        />
      </div>
      <div>
        <Label>Schriftgrösse (px)</Label>
        <Input
          type="number"
          value={props.fontSize ?? "16"}
          onChange={(e) => setProp((p: TextModuleProps) => (p.fontSize = e.target.value))}
        />
      </div>
      <div>
        <Label>Farbe</Label>
        <Input
          type="color"
          value={props.color ?? "#000000"}
          onChange={(e) => setProp((p: TextModuleProps) => (p.color = e.target.value))}
        />
      </div>
      <div>
        <Label>Ausrichtung</Label>
        <Select
          value={props.align ?? "left"}
          onValueChange={(v) => setProp((p: TextModuleProps) => (p.align = v as "left" | "center" | "right"))}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="left">Links</SelectItem>
            <SelectItem value="center">Mitte</SelectItem>
            <SelectItem value="right">Rechts</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Schriftstärke</Label>
        <Select
          value={props.fontWeight ?? "normal"}
          onValueChange={(v) => setProp((p: TextModuleProps) => (p.fontWeight = v as "normal" | "bold"))}
        >
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="normal">Normal</SelectItem>
            <SelectItem value="bold">Fett</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

TextModule.craft = {
  displayName: "Text",
  props: { text: DEFAULT_TEXT, fontSize: "16", color: "#000000", align: "left", fontWeight: "normal" },
  related: { settings: TextModuleSettings },
}
