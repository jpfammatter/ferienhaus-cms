"use client"

import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Trash2, Plus } from "lucide-react"

interface InfoItem {
  icon: string
  title: string
  text: string
}

interface InfoBoxModuleProps {
  items?: InfoItem[]
  columns?: 2 | 3 | 4
}

export function InfoBoxModuleView({
  items = [
    { icon: "📶", title: "WLAN", text: "Kostenlos & schnell" },
    { icon: "🚗", title: "Parkplatz", text: "Direkt vor dem Haus" },
    { icon: "🐕", title: "Haustiere", text: "Erlaubt" },
  ],
  columns = 3,
}: InfoBoxModuleProps) {
  return (
    <div className={`grid gap-8 p-4 grid-cols-1 md:grid-cols-${columns}`}>
      {items.map((item, i) => (
        <div key={i} className="flex flex-col items-center text-center p-6 rounded-2xl bg-white shadow-xl shadow-black/5 border border-gray-100 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
          <span className="text-4xl mb-3">{item.icon}</span>
          <h3 className="font-bold text-lg mb-1">{item.title}</h3>
          <p className="text-sm text-muted-foreground">{item.text}</p>
        </div>
      ))}
    </div>
  )
}

export function InfoBoxModule(props: InfoBoxModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="cursor-grab">
      <InfoBoxModuleView {...props} />
    </div>
  )
}

function InfoBoxSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as InfoBoxModuleProps }))
  const items = props.items ?? []

  return (
    <div className="space-y-4 p-4">
      <div>
        <Label>Spalten</Label>
        <Input
          type="number"
          min={2}
          max={4}
          value={props.columns ?? 3}
          onChange={(e) => setProp((p: InfoBoxModuleProps) => (p.columns = Number(e.target.value) as 2 | 3 | 4))}
        />
      </div>
      <Label>Einträge</Label>
      {items.map((item, i) => (
        <div key={i} className="border rounded p-3 space-y-2">
          <Input
            placeholder="Icon (Emoji)"
            value={item.icon}
            onChange={(e) =>
              setProp((p: InfoBoxModuleProps) => {
                const arr = [...(p.items ?? [])]
                arr[i] = { ...arr[i], icon: e.target.value }
                p.items = arr
              })
            }
          />
          <Input
            placeholder="Titel"
            value={item.title}
            onChange={(e) =>
              setProp((p: InfoBoxModuleProps) => {
                const arr = [...(p.items ?? [])]
                arr[i] = { ...arr[i], title: e.target.value }
                p.items = arr
              })
            }
          />
          <Input
            placeholder="Beschreibung"
            value={item.text}
            onChange={(e) =>
              setProp((p: InfoBoxModuleProps) => {
                const arr = [...(p.items ?? [])]
                arr[i] = { ...arr[i], text: e.target.value }
                p.items = arr
              })
            }
          />
          <Button
            size="sm"
            variant="destructive"
            onClick={() => setProp((p: InfoBoxModuleProps) => {
              p.items = (p.items ?? []).filter((_, j) => j !== i)
            })}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        size="sm"
        variant="outline"
        onClick={() =>
          setProp((p: InfoBoxModuleProps) => {
            p.items = [...(p.items ?? []), { icon: "⭐", title: "Feature", text: "Beschreibung" }]
          })
        }
      >
        <Plus className="h-4 w-4 mr-1" /> Eintrag hinzufügen
      </Button>
    </div>
  )
}

InfoBoxModule.craft = {
  displayName: "Info-Box",
  props: {
    items: [
      { icon: "📶", title: "WLAN", text: "Kostenlos & schnell" },
      { icon: "🚗", title: "Parkplatz", text: "Direkt vor dem Haus" },
      { icon: "🐕", title: "Haustiere", text: "Erlaubt" },
    ],
    columns: 3,
  },
  related: { settings: InfoBoxSettings },
}
