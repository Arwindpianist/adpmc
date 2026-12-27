import type { DitherPattern } from "@/components/ui/dither"

export const CAPABILITY_DITHER: Record<string, DitherPattern> = {
  "/ai": "corona",
  "/msp": "planet",
  "/networking": "ridgeline",
  "/security": "eclipse",
  "/creative": "moonrise",
  "/platforms": "orbit",
}

export const SITE_CARD_PATTERNS = [
  "glow",
  "aurora",
  "waves",
  "clouds",
  "horizon",
  "sunset",
  "planet",
  "moonrise",
  "orbit",
  "meridian",
  "eclipse",
  "ridgeline",
  "contour",
  "dunes",
  "corona",
  "orb",
  "veil",
] as const satisfies readonly DitherPattern[]

export function siteCardPattern(index: number): DitherPattern {
  return SITE_CARD_PATTERNS[index % SITE_CARD_PATTERNS.length]
}
