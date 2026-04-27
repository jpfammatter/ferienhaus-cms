"use client"

import { useEffect, useRef, useCallback } from "react"
import { useEditor, useNode } from "@craftjs/core"
import { createPortal } from "react-dom"
import { ArrowDown, ArrowUp, Move, Trash2 } from "lucide-react"

export function RenderNode({ render }: { render: React.ReactElement }) {
  const {
    id,
    name,
    isHover,
    isActive,
    parent,
    isCanvas,
    dom,
    moveable,
    deletable,
    connectors: { drag },
  } = useNode((node) => ({
    isHover: node.events.hovered,
    isActive: node.events.selected,
    name: node.data.displayName ?? node.data.name,
    parent: node.data.parent,
    isCanvas: node.data.isCanvas,
    dom: node.dom,
    moveable: node.data.parent !== null,
    deletable: node.data.parent !== null,
  }))

  const { actions, query, isEnabled } = useEditor((state) => ({
    isEnabled: state.options.enabled,
  }))

  const rootRef = useRef<HTMLDivElement | null>(null)

  // Mark hovered/active nodes via class on the DOM
  useEffect(() => {
    if (!dom) return
    if (isActive) dom.classList.add("craft-node-active")
    else dom.classList.remove("craft-node-active")
    if (isHover) dom.classList.add("craft-node-hover")
    else dom.classList.remove("craft-node-hover")
  }, [dom, isActive, isHover])

  // Reposition toolbar on scroll/resize
  const updatePosition = useCallback(() => {
    if (!rootRef.current || !dom) return
    const rect = dom.getBoundingClientRect()
    rootRef.current.style.top = `${rect.top - 36}px`
    rootRef.current.style.left = `${rect.left}px`
  }, [dom])

  useEffect(() => {
    if (!isActive || !dom) return
    updatePosition()
    const onScroll = () => updatePosition()
    window.addEventListener("scroll", onScroll, true)
    window.addEventListener("resize", onScroll)
    return () => {
      window.removeEventListener("scroll", onScroll, true)
      window.removeEventListener("resize", onScroll)
    }
  }, [isActive, dom, updatePosition])

  const siblings: string[] = parent ? query.node(parent).get().data.nodes : []
  const myIndex = siblings.indexOf(id)
  const canMoveUp = myIndex > 0
  const canMoveDown = myIndex >= 0 && myIndex < siblings.length - 1

  function move(dir: -1 | 1) {
    if (!parent) return
    const newIndex = myIndex + dir
    if (newIndex < 0 || newIndex >= siblings.length) return
    actions.move(id, parent, dir === 1 ? newIndex + 1 : newIndex)
  }

  if (!isEnabled) return render

  return (
    <>
      {render}
      {isActive && !isCanvas && dom && typeof document !== "undefined" &&
        createPortal(
          <div
            ref={rootRef}
            onMouseDown={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="fixed z-[9999] flex items-center gap-1 rounded-md bg-slate-900 text-white shadow-lg pointer-events-auto"
            style={{ top: 0, left: 0 }}
          >
            <span className="px-3 py-1.5 text-xs font-medium tracking-wide border-r border-white/10">
              {name}
            </span>
            <button
              ref={(ref) => { if (ref) drag(ref) }}
              className="cursor-move px-2 py-1.5 hover:bg-white/10 transition-colors"
              title="Modul verschieben (ziehen)"
              disabled={!moveable}
            >
              <Move className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => move(-1)}
              disabled={!canMoveUp}
              className="px-2 py-1.5 hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              title="Nach oben"
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => move(1)}
              disabled={!canMoveDown}
              className="px-2 py-1.5 hover:bg-white/10 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              title="Nach unten"
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
            {deletable && (
              <button
                onClick={() => {
                  if (!query.node(id).isDeletable()) return
                  actions.selectNode()
                  actions.delete(id)
                }}
                className="px-2 py-1.5 hover:bg-red-500/30 text-red-300 transition-colors"
                title="Löschen"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>,
          document.body,
        )}
    </>
  )
}
