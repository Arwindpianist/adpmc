import focusJson from "@/content/focus.json"

export type FocusContent = {
  month: string
  headline: string
  summary: string
  audience: string
  availability: string
  ctaLabel: string
  ctaHref: string
}

export function getFocus(): FocusContent {
  return focusJson as FocusContent
}
