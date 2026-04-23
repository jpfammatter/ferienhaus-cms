import { MediaLibrary } from "@/components/admin/MediaLibrary"

export default function MediaPage() {
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold mb-2">Medienbibliothek</h1>
      <p className="text-muted-foreground mb-8">
        Hochgeladene Bilder können in den Modulen via Bildauswahl verwendet werden.
      </p>
      <MediaLibrary />
    </div>
  )
}
