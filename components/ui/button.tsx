import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "gpu-layer inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-medium transition-[transform,background-color,color,border-color,box-shadow,opacity] duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 active:scale-[0.985] [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "min-h-11 border border-primary/20 bg-primary text-primary-foreground shadow-[0_10px_24px_rgba(15,107,102,0.22)] hover:bg-primary-hover",
        destructive:
          "min-h-11 bg-destructive text-destructive-foreground shadow-[0_16px_40px_rgba(128,24,24,0.18)] hover:bg-destructive/90",
        outline:
          "min-h-11 border border-border bg-card text-heading shadow-sm transition-[border-color] duration-150 hover:border-primary/40 hover:bg-secondary",
        secondary:
          "min-h-11 border border-border bg-secondary text-heading shadow-sm transition-[border-color] duration-150 hover:border-primary/35 hover:bg-secondary-hover",
        ghost: "min-h-11 text-foreground hover:bg-primary/10 hover:text-primary",
        link: "min-h-11 text-primary underline-offset-4 hover:text-primary-hover hover:underline",
      },
      size: {
        default: "h-11 min-h-11 px-5",
        sm: "h-11 min-h-11 px-4 text-[13px]",
        lg: "h-12 min-h-12 px-6 text-sm",
        icon: "h-11 min-h-11 w-11 min-w-11 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button"
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = "Button"

export { Button, buttonVariants }
