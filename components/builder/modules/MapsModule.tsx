"use client"

import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"

interface MapsModuleProps {
  address?: string
  zoom?: number
  apiKey?: string
}

export function MapsModuleView({
  address = "Musterstrasse 1, 8000 Zürich",
  zoom = 14,
  apiKey = "",
}: MapsModuleProps) {
  const encodedAddress = encodeURIComponent(address)
  const src = apiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodedAddress}&zoom=${zoom}`
    : `https://www.google.com/maps?q=${encodedAddress}&output=embed`

  return (
    <div className="w-full">
      <iframe
        src={src}
        width="100%"
        height="400"
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="rounded-lg border-0"
        title="Karte"
      />
    </div>
  )
}

export function MapsModule(props: MapsModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="relative cursor-grab">
      {/* Overlay to catch clicks in the editor so the iframe doesn't swallow them */}
      <div className="absolute inset-0 z-10" />
      <MapsModuleView {...props} />
    </div>
  )
}

function MapsModuleSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as MapsModuleProps }))

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Adresse</Label>
        <Input
          value={props.address ?? ""}
          onChange={(e) => setProp((p: MapsModuleProps) => (p.address = e.target.value))}
        />
      </div>
      <div>
        <Label>Zoom (1–20)</Label>
        <Input
          type="number"
          min={1}
          max={20}
          value={props.zoom ?? 14}
          onChange={(e) => setProp((p: MapsModuleProps) => (p.zoom = Number(e.target.value)))}
        />
      </div>
      <div>
        <Label>Google Maps API Key</Label>
        <Input
          value={props.apiKey ?? ""}
          onChange={(e) => setProp((p: MapsModuleProps) => (p.apiKey = e.target.value))}
          placeholder="AIza..."
        />
      </div>
    </div>
  )
}

MapsModule.craft = {
  displayName: "Google Maps",
  props: { address: "Musterstrasse 1, 8000 Zürich", zoom: 14, apiKey: "" },
  related: { settings: MapsModuleSettings },
}
