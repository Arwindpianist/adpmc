"use client"

import type { ComponentProps, ReactNode } from "react"

import { Dither, type DitherPattern } from "@/components/ui/dither"
import { cn } from "@/lib/utils"

export { CAPABILITY_DITHER, SITE_CARD_PATTERNS, siteCardPattern } from "@/components/site/dither-patterns"

export const SITE_DITHER_COLORS = [
  "transparent",
  "color-mix(in srgb, var(--primary) 28%, transparent)",
  "var(--primary)",
  "var(--primary-hover)",
] as const

type SiteDitherProps = {
  pattern: DitherPattern
  className?: string
  intensity?: number
  interactive?: boolean
  dotSize?: number
  speed?: number
  fps?: number
}

export function SiteDither({
  pattern,
  className,
  intensity = 0.42,
  interactive = false,
  dotSize = 2,
  speed = 0.65,
  fps = 24,
}: SiteDitherProps) {
  return (
    <Dither
      pattern={pattern}
      colors={SITE_DITHER_COLORS}
      intensity={intensity}
      interactive={interactive}
      dotSize={dotSize}
      speed={speed}
      fps={Math.min(fps, 24)}
      className={className}
    />
  )
}

export function DitherPanel({
  pattern,
  children,
  className,
  contentClassName,
  interactive = false,
  intensity = 0.4,
  ...props
}: {
  pattern: DitherPattern
  children: ReactNode
  className?: string
  contentClassName?: string
  interactive?: boolean
  intensity?: number
} & Omit<ComponentProps<"div">, "children" | "className">) {
  return (
    <div
      className={cn("relative isolate overflow-hidden [&>*:not([data-dither-layer])]:relative [&>*:not([data-dither-layer])]:z-10", className, contentClassName)}
      {...props}
    >
      <div data-dither-layer aria-hidden className="pointer-events-none absolute inset-0">
        <SiteDither pattern={pattern} intensity={intensity} interactive={interactive} />
      </div>
      <div
        data-dither-layer
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] bg-[color-mix(in_srgb,var(--card)_72%,transparent)]"
      />
      {children}
    </div>
  )
}

/** A standalone decorative dither area with no content layered on top. */
export function DitherAccent({
  pattern,
  className,
  intensity = 0.55,
}: {
  pattern: DitherPattern
  className?: string
  intensity?: number
}) {
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none relative isolate overflow-hidden bg-[color-mix(in_srgb,var(--card)_90%,var(--primary)_10%)]",
        className
      )}
    >
      <SiteDither pattern={pattern} intensity={intensity} />
    </div>
  )
}
