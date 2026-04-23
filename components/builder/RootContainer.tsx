"use client"

import { useNode } from "@craftjs/core"

export function RootContainer({ children }: { children?: React.ReactNode }) {
  const { connectors: { connect } } = useNode()

  return (
    <div ref={(ref) => { if (ref) connect(ref) }} className="min-h-[400px] w-full max-w-5xl mx-auto px-4 md:px-8 py-12 space-y-16">
      {children}
    </div>
  )
}

RootContainer.craft = {
  displayName: "Seite",
  isCanvas: true,
}
