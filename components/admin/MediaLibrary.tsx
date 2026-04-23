"use client"

import { useEffect, useState, useRef, useCallback } from "react"
import { toast, Toaster } from "sonner"
import { Button } from "@/components/ui/button"
import { Trash2, Upload, Copy, Check } from "lucide-react"
import type { MediaAsset } from "@prisma/client"

export function MediaLibrary({ pickMode = false, onPick }: { pickMode?: boolean; onPick?: (url: string) => void }) {
  const [items, setItems] = useState<MediaAsset[]>([])
  const [uploading, setUploading] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    const res = await fetch("/api/media")
    if (res.ok) setItems(await res.json())
  }, [])

  useEffect(() => { load() }, [load])

  async function upload(files: FileList | null) {
    if (!files || files.length === 0) return
    setUploading(true)
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData()
        fd.append("file", file)
        const res = await fetch("/api/media", { method: "POST", body: fd })
        if (!res.ok) {
          const err = await res.json().catch(() => ({}))
          toast.error(`${file.name}: ${err.error ?? "Upload fehlgeschlagen"}`)
        }
      }
      await load()
      toast.success("Hochgeladen")
    } finally {
      setUploading(false)
      if (fileInput.current) fileInput.current.value = ""
    }
  }

  async function remove(id: string) {
    if (!confirm("Bild wirklich löschen?")) return
    const res = await fetch(`/api/media/${id}`, { method: "DELETE" })
    if (res.ok) {
      setItems((prev) => prev.filter((i) => i.id !== id))
      toast.success("Gelöscht")
    } else {
      toast.error("Fehler beim Löschen")
    }
  }

  async function copyUrl(item: MediaAsset) {
    await navigator.clipboard.writeText(item.url)
    setCopiedId(item.id)
    setTimeout(() => setCopiedId(null), 1500)
  }

  return (
    <>
      {!pickMode && <Toaster />}
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-muted-foreground">{items.length} Bild(er)</p>
        <Button onClick={() => fileInput.current?.click()} disabled={uploading}>
          <Upload className="h-4 w-4 mr-2" />
          {uploading ? "Lade hoch..." : "Bilder hochladen"}
        </Button>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple
          hidden
          onChange={(e) => upload(e.target.files)}
        />
      </div>

      {items.length === 0 ? (
        <div className="border-2 border-dashed rounded-lg p-12 text-center text-muted-foreground">
          Noch keine Bilder hochgeladen. Klick auf „Bilder hochladen" um zu starten.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {items.map((item) => (
            <div key={item.id} className="group relative border rounded-lg overflow-hidden bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={item.url}
                alt={item.filename}
                className={`w-full h-40 object-cover ${pickMode ? "cursor-pointer" : ""}`}
                onClick={() => pickMode && onPick?.(item.url)}
              />
              <div className="p-2 text-xs">
                <p className="truncate" title={item.filename}>{item.filename}</p>
                <p className="text-muted-foreground">{Math.round(item.size / 1024)} KB</p>
              </div>
              {!pickMode && (
                <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => copyUrl(item)}
                    className="bg-black/70 text-white rounded p-1.5 hover:bg-black"
                    title="URL kopieren"
                  >
                    {copiedId === item.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    onClick={() => remove(item.id)}
                    className="bg-destructive text-white rounded p-1.5 hover:bg-destructive/80"
                    title="Löschen"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  )
}
