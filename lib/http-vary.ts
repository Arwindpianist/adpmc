export const NEXT_VARY = "rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch"

export function varyWithAccept(existing?: string | null): string {
  const parts = new Set(
    `${existing ?? NEXT_VARY}`
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean)
  )
  parts.add("Accept")
  for (const value of NEXT_VARY.split(",").map((part) => part.trim())) {
    parts.add(value)
  }
  return Array.from(parts).join(", ")
}

export function markdownHeaders(existingVary?: string | null): HeadersInit {
  return {
    "Content-Type": "text/markdown; charset=utf-8",
    Vary: varyWithAccept(existingVary),
  }
}
