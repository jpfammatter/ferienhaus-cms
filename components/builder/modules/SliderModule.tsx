"use client"

import { useState, useEffect } from "react"
import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, Trash2, Plus } from "lucide-react"
import { ImagePicker } from "../ImagePicker"

interface SliderModuleProps {
  images?: string[]
  autoplay?: boolean
  interval?: number
}

export function SliderModuleView({
  images = ["https://placehold.co/800x400", "https://placehold.co/800x400/333/fff"],
  autoplay = false,
  interval = 3000,
}: SliderModuleProps) {
  const [current, setCurrent] = useState(0)

  useEffect(() => {
    if (!autoplay || images.length <= 1) return
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % images.length)
    }, interval)
    return () => clearInterval(timer)
  }, [autoplay, interval, images.length])

  const prev = () => setCurrent((c) => (c - 1 + images.length) % images.length)
  const next = () => setCurrent((c) => (c + 1) % images.length)

  return (
    <div className="relative w-full overflow-hidden rounded-2xl shadow-xl shadow-black/10">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={images[current]}
        alt={`Slide ${current + 1}`}
        className="w-full object-cover"
        style={{ maxHeight: 480 }}
      />
      {images.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/30 backdrop-blur-md border border-white/20 text-white rounded-full p-2 transition-all hover:bg-white/50 hover:scale-110 active:scale-95"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/30 backdrop-blur-md border border-white/20 text-white rounded-full p-2 transition-all hover:bg-white/50 hover:scale-110 active:scale-95"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full ${i === current ? "bg-white" : "bg-white/50"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

export function SliderModule(props: SliderModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="cursor-grab">
      <SliderModuleView {...props} />
    </div>
  )
}

function SliderModuleSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as SliderModuleProps }))
  const images = props.images ?? []

  return (
    <div className="space-y-4 p-4">
      <Label>Bilder</Label>
      {images.map((img, i) => (
        <div key={i} className="flex gap-2 items-start">
          <div className="flex-1">
            <ImagePicker
              value={img}
              onChange={(url) =>
                setProp((p: SliderModuleProps) => {
                  const arr = [...(p.images ?? [])]
                  arr[i] = url
                  p.images = arr
                })
              }
            />
          </div>
          <Button
            size="sm"
            variant="destructive"
            onClick={() =>
              setProp((p: SliderModuleProps) => {
                p.images = (p.images ?? []).filter((_, j) => j !== i)
              })
            }
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          setProp((p: SliderModuleProps) => {
            p.images = [...(p.images ?? []), "https://placehold.co/800x400"]
          })
        }
      >
        <Plus className="h-4 w-4 mr-1" /> Bild hinzufügen
      </Button>
      <div className="flex items-center gap-2 mt-2">
        <input
          type="checkbox"
          id="autoplay"
          checked={props.autoplay ?? false}
          onChange={(e) => setProp((p: SliderModuleProps) => (p.autoplay = e.target.checked))}
        />
        <Label htmlFor="autoplay">Autoplay</Label>
      </div>
      {props.autoplay && (
        <div>
          <Label>Intervall (ms)</Label>
          <Input
            type="number"
            value={props.interval ?? 3000}
            onChange={(e) =>
              setProp((p: SliderModuleProps) => (p.interval = Number(e.target.value)))
            }
          />
        </div>
      )}
    </div>
  )
}

SliderModule.craft = {
  displayName: "Slider",
  props: { images: ["https://placehold.co/800x400"], autoplay: false, interval: 3000 },
  related: { settings: SliderModuleSettings },
}
