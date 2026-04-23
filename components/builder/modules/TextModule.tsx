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

interface TextModuleProps {
  text?: string
  fontSize?: string
  color?: string
  align?: "left" | "center" | "right"
  fontWeight?: "normal" | "bold"
}

export function TextModuleView({
  text = "Ihr Text hier...",
  fontSize = "16",
  color = "#000000",
  align = "left",
  fontWeight = "normal",
}: TextModuleProps) {
  return (
    <div
      style={{
        fontSize: `${fontSize}px`,
        color,
        textAlign: align,
        fontWeight,
        padding: "8px",
      }}
    >
      {text}
    </div>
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
        <Label>Text</Label>
        <Textarea
          value={props.text ?? ""}
          onChange={(e) => setProp((p: TextModuleProps) => (p.text = e.target.value))}
          rows={4}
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
  props: { text: "Ihr Text hier...", fontSize: "16", color: "#000000", align: "left", fontWeight: "normal" },
  related: { settings: TextModuleSettings },
}
