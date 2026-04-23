"use client"

import { useNode } from "@craftjs/core"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Trash2, Plus } from "lucide-react"

interface ListItem {
  icon: string
  text: string
}

interface ListModuleProps {
  items?: ListItem[]
  showIcons?: boolean
}

export function ListModuleView({
  items = [{ icon: "✓", text: "Merkmal 1" }, { icon: "✓", text: "Merkmal 2" }],
  showIcons = true,
}: ListModuleProps) {
  return (
    <ul className="space-y-2 p-4">
      {items.map((item, i) => (
        <li key={i} className="flex items-center gap-3">
          {showIcons && <span className="text-lg">{item.icon}</span>}
          <span>{item.text}</span>
        </li>
      ))}
    </ul>
  )
}

export function ListModule(props: ListModuleProps) {
  const { connectors: { connect, drag } } = useNode()
  return (
    <div ref={(ref) => { if (ref) connect(drag(ref)) }} className="cursor-grab">
      <ListModuleView {...props} />
    </div>
  )
}

function ListModuleSettings() {
  const { actions: { setProp }, props } = useNode((node) => ({ props: node.data.props as ListModuleProps }))
  const items = props.items ?? []

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="showIcons"
          checked={props.showIcons ?? true}
          onChange={(e) => setProp((p: ListModuleProps) => (p.showIcons = e.target.checked))}
        />
        <Label htmlFor="showIcons">Icons anzeigen</Label>
      </div>
      <Label>Einträge</Label>
      {items.map((item, i) => (
        <div key={i} className="flex gap-2">
          <Input
            value={item.icon}
            className="w-16"
            onChange={(e) =>
              setProp((p: ListModuleProps) => {
                const arr = [...(p.items ?? [])]
                arr[i] = { ...arr[i], icon: e.target.value }
                p.items = arr
              })
            }
          />
          <Input
            value={item.text}
            onChange={(e) =>
              setProp((p: ListModuleProps) => {
                const arr = [...(p.items ?? [])]
                arr[i] = { ...arr[i], text: e.target.value }
                p.items = arr
              })
            }
          />
          <Button
            size="sm"
            variant="destructive"
            onClick={() =>
              setProp((p: ListModuleProps) => {
                p.items = (p.items ?? []).filter((_, j) => j !== i)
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
          setProp((p: ListModuleProps) => {
            p.items = [...(p.items ?? []), { icon: "✓", text: "Neuer Eintrag" }]
          })
        }
      >
        <Plus className="h-4 w-4 mr-1" /> Eintrag hinzufügen
      </Button>
    </div>
  )
}

ListModule.craft = {
  displayName: "Liste",
  props: { items: [{ icon: "✓", text: "Merkmal 1" }, { icon: "✓", text: "Merkmal 2" }], showIcons: true },
  related: { settings: ListModuleSettings },
}
