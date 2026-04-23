"use client"

import { useEditor } from "@craftjs/core"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"

export function SettingsPanel() {
  const { actions, selected, isActive } = useEditor((state, query) => {
    const selectedId = state.events.selected ? [...state.events.selected][0] : null
    const selected = selectedId ? {
      id: selectedId,
      name: state.nodes[selectedId]?.data?.displayName ?? state.nodes[selectedId]?.data?.name,
      settings: state.nodes[selectedId]?.related?.settings,
    } : null
    return { selected, isActive: query.getEvent("selected").first() !== undefined }
  })

  return (
    <aside className="w-64 border-l bg-background overflow-y-auto flex flex-col">
      <div className="p-3 border-b flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Einstellungen
          </p>
          {selected && (
            <p className="text-sm font-medium mt-1">{selected.name}</p>
          )}
        </div>
        {selected && selected.id !== 'ROOT' && (
          <Button
            variant="ghost"
            size="icon"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive shrink-0"
            onClick={() => {
              actions.delete(selected.id)
            }}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="flex-1">
        {isActive && selected?.settings ? (
          <selected.settings />
        ) : (
          <div className="p-4 text-sm text-muted-foreground text-center mt-8">
            Wählen Sie ein Element aus, um es zu bearbeiten.
          </div>
        )}
      </div>
    </aside>
  )
}
