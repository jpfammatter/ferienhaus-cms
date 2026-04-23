"use client"

import { useEditor } from "@craftjs/core"

export function SettingsPanel() {
  const { selected, isActive } = useEditor((state, query) => {
    const selectedId = state.events.selected ? [...state.events.selected][0] : null
    const selected = selectedId ? {
      id: selectedId,
      name: state.nodes[selectedId]?.data?.displayName ?? state.nodes[selectedId]?.data?.name,
      settings: state.nodes[selectedId]?.related?.settings,
    } : null
    return { selected, isActive: query.getEvent("selected").first() !== undefined }
  })

  return (
    <aside className="w-64 border-l bg-background overflow-y-auto">
      <div className="p-3 border-b">
        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Einstellungen
        </p>
        {selected && (
          <p className="text-sm font-medium mt-1">{selected.name}</p>
        )}
      </div>

      {isActive && selected?.settings ? (
        <selected.settings />
      ) : (
        <div className="p-4 text-sm text-muted-foreground text-center mt-8">
          Wählen Sie ein Element aus, um es zu bearbeiten.
        </div>
      )}
    </aside>
  )
}
