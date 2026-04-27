"use client"

import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { ImagePicker } from "../ImagePicker"

interface ImageModuleProps {
  src?: string
  alt?: string
  caption?: string
  fullWidth?: boolean
}

export function ImageModuleView({
  src = "https://placehold.co/800x400",
  alt = "",
  caption = "",
  fullWidth = true,
}: ImageModuleProps) {
  return (
    <div className={`${fullWidth ? "w-full" : "max-w-lg mx-auto"} p-2`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="public-image-frame w-full object-cover shadow-lg shadow-black/5"
      />
      {caption && (
        <p className="public-meta text-center mt-2">{caption}</p>
      )}
    </div>
  )
}

export function ImageModule(props: ImageModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="cursor-grab">
      <ImageModuleView {...props} />
    </div>
  )
}

function ImageModuleSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as ImageModuleProps }))

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Bild</Label>
        <ImagePicker
          value={props.src ?? ""}
          onChange={(url) => setProp((p: ImageModuleProps) => (p.src = url))}
        />
      </div>
      <div>
        <Label>Alt-Text</Label>
        <Input
          value={props.alt ?? ""}
          onChange={(e) => setProp((p: ImageModuleProps) => (p.alt = e.target.value))}
        />
      </div>
      <div>
        <Label>Bildunterschrift</Label>
        <Input
          value={props.caption ?? ""}
          onChange={(e) => setProp((p: ImageModuleProps) => (p.caption = e.target.value))}
        />
      </div>
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="fullWidth"
          checked={props.fullWidth ?? true}
          onChange={(e) => setProp((p: ImageModuleProps) => (p.fullWidth = e.target.checked))}
        />
        <Label htmlFor="fullWidth">Vollbreite</Label>
      </div>
    </div>
  )
}

ImageModule.craft = {
  displayName: "Bild",
  props: { src: "https://placehold.co/800x400", alt: "", caption: "", fullWidth: true },
  related: { settings: ImageModuleSettings },
}
