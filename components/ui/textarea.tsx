import * as React from "react"

import { cn } from "@/lib/utils"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-16 w-full rounded-[8px] border border-[#dddddd] bg-[#ffffff] px-4 py-[14px] text-base transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-[#222222] focus-visible:ring-2 focus-visible:ring-[#222222] disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 md:text-base",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
