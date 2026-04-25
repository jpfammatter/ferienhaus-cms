"use client"

import { useNode } from "@craftjs/core"

export function RootContainer({ children }: { children?: React.ReactNode }) {
  const { connectors: { connect } } = useNode()

  return (
    <div ref={(ref) => { if (ref) connect(ref) }} className="min-h-[400px] w-full">
      {children}
    </div>
  )
}

RootContainer.craft = {
  displayName: "Seite",
  isCanvas: true,
}
