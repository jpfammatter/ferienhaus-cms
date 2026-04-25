"use client"

import { useNode, useEditor } from "@craftjs/core"

export function RootContainer({ children }: { children?: React.ReactNode }) {
  const { connectors: { connect } } = useNode()
  const { enabled } = useEditor((state) => ({ enabled: state.options.enabled }))

  const isEmpty = !children || (Array.isArray(children) && children.length === 0)

  return (
    <div
      ref={(ref) => { if (ref) connect(ref) }}
      className={`w-full ${enabled ? "min-h-[60vh] pb-[40vh]" : ""}`}
    >
      {children}
      {enabled && isEmpty && (
        <div className="m-8 border-2 border-dashed border-slate-300 rounded-xl p-16 text-center text-slate-400">
          Modul aus der linken Leiste hierher ziehen
        </div>
      )}
    </div>
  )
}

RootContainer.craft = {
  displayName: "Seite",
  isCanvas: true,
}
