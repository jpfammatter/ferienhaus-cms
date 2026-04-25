import {
  TextModuleView,
  ImageModuleView,
  SliderModuleView,
  ListModuleView,
  MapsModuleView,
  PriceCalculatorModuleView,
  ContactFormModuleView,
  HeroModuleView,
  InfoBoxModuleView,
  SectionModuleView,
  TestimonialsModuleView,
} from "./modules"

type CraftNode = {
  type: { resolvedName: string }
  props: Record<string, unknown>
  nodes: string[]
  linkedNodes: Record<string, string>
}

type CraftState = Record<string, CraftNode>

const componentMap: Record<string, React.ComponentType<Record<string, unknown>>> = {
  HeroModule: HeroModuleView as unknown as React.ComponentType<Record<string, unknown>>,
  TextModule: TextModuleView as unknown as React.ComponentType<Record<string, unknown>>,
  ImageModule: ImageModuleView as unknown as React.ComponentType<Record<string, unknown>>,
  SliderModule: SliderModuleView as unknown as React.ComponentType<Record<string, unknown>>,
  ListModule: ListModuleView as unknown as React.ComponentType<Record<string, unknown>>,
  MapsModule: MapsModuleView as unknown as React.ComponentType<Record<string, unknown>>,
  PriceCalculatorModule: PriceCalculatorModuleView as unknown as React.ComponentType<Record<string, unknown>>,
  ContactFormModule: ContactFormModuleView as unknown as React.ComponentType<Record<string, unknown>>,
  InfoBoxModule: InfoBoxModuleView as unknown as React.ComponentType<Record<string, unknown>>,
  SectionModule: SectionModuleView as unknown as React.ComponentType<Record<string, unknown>>,
  TestimonialsModule: TestimonialsModuleView as unknown as React.ComponentType<Record<string, unknown>>,
}

function renderNode(nodeId: string, state: CraftState): React.ReactNode {
  const node = state[nodeId]
  if (!node) return null

  const { type, props, nodes } = node
  const componentName = type.resolvedName

  if (componentName === "RootContainer") {
    return (
      <div key={nodeId} className="w-full">
        {nodes.map((id) => renderNode(id, state))}
      </div>
    )
  }

  const Component = componentMap[componentName]
  if (!Component) return null

  const children = nodes.length > 0
    ? nodes.map((id) => renderNode(id, state))
    : undefined

  return <Component key={nodeId} {...props}>{children}</Component>
}

export default function PublicRenderer({
  content,
  locale,
}: {
  content: unknown
  locale: string
}) {
  if (!content) {
    return (
      <div className="min-h-screen flex items-center justify-center text-center px-4">
        <div>
          <h1 className="text-4xl font-bold mb-4">Willkommen</h1>
          <p className="text-muted-foreground">
            Diese Seite wurde noch nicht eingerichtet. Bitte bearbeiten Sie sie im{" "}
            <a href="/admin/editor" className="underline">
              Admin-Bereich
            </a>
            .
          </p>
        </div>
      </div>
    )
  }

  let state: CraftState
  try {
    state = typeof content === "string" ? JSON.parse(content) : (content as CraftState)
  } catch {
    return <div>Fehler beim Laden der Seite.</div>
  }

  const rootId = Object.keys(state).find(
    (id) => state[id].type.resolvedName === "RootContainer"
  ) ?? "ROOT"

  return (
    <main lang={locale}>
      {renderNode(rootId, state)}
    </main>
  )
}
