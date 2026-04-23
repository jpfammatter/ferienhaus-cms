"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Image as ImageIcon } from "lucide-react"
import { MediaLibrary } from "@/components/admin/MediaLibrary"

export function ImagePicker({
  value,
  onChange,
}: {
  value: string
  onChange: (url: string) => void
}) {
  const [open, setOpen] = useState(false)

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://... oder /uploads/..." />
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            type="button"
            title="Aus Medienbibliothek wählen"
            className="inline-flex items-center justify-center h-10 w-10 shrink-0 rounded-md border border-input bg-background text-sm font-medium hover:bg-muted transition-colors"
          >
            <ImageIcon className="h-4 w-4" />
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Bild auswählen</DialogTitle>
            </DialogHeader>
            <MediaLibrary
              pickMode
              onPick={(url) => {
                onChange(url)
                setOpen(false)
              }}
            />
          </DialogContent>
        </Dialog>
      </div>
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="w-full max-h-32 object-cover rounded border" />
      )}
    </div>
  )
}
