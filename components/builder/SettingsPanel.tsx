"use client"

import { useEffect, useRef, useState, useCallback } from "react"
import { useEditor } from "@craftjs/core"
import { Button } from "@/components/ui/button"
import { Trash2 } from "lucide-react"

const MIN_WIDTH = 240
const MAX_WIDTH = 720
const DEFAULT_WIDTH = 320
const STORAGE_KEY = "pageeditor.settingsPanel.width"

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

  const [width, setWidth] = useState(DEFAULT_WIDTH)
  const dragStartRef = useRef<{ x: number; width: number } | null>(null)

  useEffect(() => {
    const saved = Number(localStorage.getItem(STORAGE_KEY))
    if (saved >= MIN_WIDTH && saved <= MAX_WIDTH) setWidth(saved)
  }, [])

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    dragStartRef.current = { x: e.clientX, width }
    document.body.style.cursor = "col-resize"
    document.body.style.userSelect = "none"
  }, [width])

  useEffect(() => {
    function onMove(e: MouseEvent) {
      if (!dragStartRef.current) return
      const delta = dragStartRef.current.x - e.clientX
      const next = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, dragStartRef.current.width + delta))
      setWidth(next)
    }
    function onUp() {
      if (!dragStartRef.current) return
      dragStartRef.current = null
      document.body.style.cursor = ""
      document.body.style.userSelect = ""
      setWidth((w) => {
        localStorage.setItem(STORAGE_KEY, String(w))
        return w
      })
    }
    window.addEventListener("mousemove", onMove)
    window.addEventListener("mouseup", onUp)
    return () => {
      window.removeEventListener("mousemove", onMove)
      window.removeEventListener("mouseup", onUp)
    }
  }, [])

  return (
    <aside
      className="relative border-l bg-background overflow-y-auto flex flex-col shrink-0"
      style={{ width }}
    >
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Einstellungs-Breite ändern"
        onMouseDown={onMouseDown}
        onDoubleClick={() => {
          setWidth(DEFAULT_WIDTH)
          localStorage.setItem(STORAGE_KEY, String(DEFAULT_WIDTH))
        }}
        className="absolute left-0 top-0 h-full w-1.5 -translate-x-1/2 cursor-col-resize hover:bg-primary/40 active:bg-primary/60 z-10"
      />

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
