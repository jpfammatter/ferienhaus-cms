import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-[8px] border border-transparent bg-clip-padding text-base font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-[#222222] focus-visible:ring-2 focus-visible:ring-[#222222] active:scale-[0.92] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        outline:
          "border-[#dddddd] bg-white text-[#222222] hover:bg-[#f7f7f7] aria-expanded:bg-[#f7f7f7]",
        secondary:
          "border border-[#dddddd] bg-white text-[#222222] hover:bg-[#f7f7f7] aria-expanded:bg-[#f7f7f7]",
        ghost:
          "hover:bg-[#f7f7f7] text-[#222222] aria-expanded:bg-[#f7f7f7]",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20",
        link: "text-[#428bff] underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-[48px] px-6 py-[14px]",
        xs: "h-8 px-3 text-xs rounded-[8px]",
        sm: "h-10 px-4 text-sm rounded-[8px]",
        lg: "h-14 px-8 text-lg rounded-[8px]",
        icon: "size-10 rounded-full border border-transparent bg-[#f2f2f2] text-[#222222] active:ring-4 active:ring-white",
        "icon-xs":
          "size-6 rounded-full",
        "icon-sm":
          "size-8 rounded-full",
        "icon-lg": "size-12 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
