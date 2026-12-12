import * as React from "react"
import { cva } from "class-variance-authority";
import { Slot } from "radix-ui"
import { Loader2 } from "lucide-react"

import { cn } from "@/lib/utils"

// Sizes below 44px get an invisible, centred ::after that makes the tap area 44px
const HIT_AREA =
  "after:absolute after:inset-x-0 after:top-1/2 after:min-h-11 after:-translate-y-1/2"
const ICON_HIT_AREA =
  "after:absolute after:top-1/2 after:left-1/2 after:size-11 after:-translate-x-1/2 after:-translate-y-1/2"

const buttonVariants = cva(
  "group/button relative inline-flex shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-transparent bg-clip-padding text-sm font-semibold whitespace-nowrap transition-[color,background-color,border-color,box-shadow,transform] duration-150 outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/60 motion-safe:active:not-aria-[haspopup]:scale-[0.97] disabled:pointer-events-none disabled:opacity-50 aria-[busy=true]:cursor-progress aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground shadow-card hover:bg-primary/90",
        outline:
          "border-border bg-card text-foreground hover:bg-muted aria-expanded:bg-muted",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary",
        ghost:
          "text-foreground hover:bg-muted aria-expanded:bg-muted",
        destructive:
          "bg-danger-soft text-danger hover:bg-danger/15 focus-visible:ring-danger/30",
        danger:
          "bg-danger text-danger-foreground shadow-card hover:bg-danger/90 focus-visible:ring-danger/40",
        link: "text-rain underline-offset-4 hover:underline",
      },
      size: {
        default: "h-11 px-4",
        xs: cn("h-8 gap-1 px-2.5 text-xs [&_svg:not([class*='size-'])]:size-4", HIT_AREA),
        sm: cn("h-9 gap-1.5 px-3 [&_svg:not([class*='size-'])]:size-4", HIT_AREA),
        lg: "h-12 px-5 text-base",
        icon: "size-11",
        "icon-xs": cn("size-8 [&_svg:not([class*='size-'])]:size-4", ICON_HIT_AREA),
        "icon-sm": cn("size-9 [&_svg:not([class*='size-'])]:size-4", ICON_HIT_AREA),
        "icon-lg": "size-12",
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
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      aria-busy={loading || undefined}
      disabled={asChild ? undefined : disabled || loading}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}>
      {/* Slot needs a single child, so the spinner is only added to real buttons */}
      {loading && !asChild ? (
        <>
          <Loader2 className="motion-safe:animate-spin" aria-hidden="true" />
          {children}
        </>
      ) : (
        children
      )}
    </Comp>
  );
}

export { Button, buttonVariants }
