"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"

import { Dither } from "@/components/ui/dither"
import type { ResolvedTheme } from "@/lib/theme"

const COVER_MS = 340
const HOLD_MS = 160
const REVEAL_MS = 380
const TOTAL_MS = COVER_MS + HOLD_MS + REVEAL_MS

const VEIL_SHADER = `
float field(vec2 uv, float t) {
  vec2 p = (uv - 0.5) * vec2(uAspect, 1.0);
  float n = fbm(p * 5.2 + vec2(t * 0.07, -t * 0.05));
  float m = fbm(p * 11.5 - vec2(t * 0.04, t * 0.06));
  return clamp(n * 0.74 + m * 0.36, 0.0, 1.0);
}`

const VEIL_COLORS: Record<ResolvedTheme, readonly string[]> = {
  light: [
    "transparent",
    "color-mix(in srgb, #0f6b66 42%, transparent)",
    "#0f6b66",
    "#0c5753",
  ],
  dark: [
    "transparent",
    "color-mix(in srgb, #4eb8b0 46%, transparent)",
    "#4eb8b0",
    "#6ec9c2",
  ],
}

const VEIL_FILL: Record<ResolvedTheme, string> = {
  light: "#f6f1e8",
  dark: "#12110f",
}

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

function coverAt(elapsed: number) {
  if (elapsed <= COVER_MS) return easeInOutCubic(elapsed / COVER_MS)
  if (elapsed <= COVER_MS + HOLD_MS) return 1
  const reveal = (elapsed - COVER_MS - HOLD_MS) / REVEAL_MS
  return 1 - easeInOutCubic(Math.min(1, reveal))
}

type ThemeTransitionProps = {
  to: ResolvedTheme
  onCovered: () => void
  onDone: () => void
}

export function ThemeTransition({ to, onCovered, onDone }: ThemeTransitionProps) {
  const [cover, setCover] = useState(0)
  const covered = useRef(false)
  const onCoveredRef = useRef(onCovered)
  const onDoneRef = useRef(onDone)
  onCoveredRef.current = onCovered
  onDoneRef.current = onDone

  useEffect(() => {
    const started = performance.now()
    let frame = 0

    const tick = (now: number) => {
      const elapsed = now - started
      const next = coverAt(elapsed)
      setCover(next)

      if (!covered.current && elapsed >= COVER_MS) {
        covered.current = true
        onCoveredRef.current()
      }

      if (elapsed >= TOTAL_MS) {
        setCover(0)
        onDoneRef.current()
        return
      }

      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [to])

  return (
    <div
      aria-hidden="true"
      className="theme-dither-veil"
      style={{ "--theme-veil-cover": String(cover) } as CSSProperties}
    >
      <div
        className="theme-dither-veil__fill"
        style={{
          backgroundColor: VEIL_FILL[to],
          opacity: Math.min(1, cover / 0.78),
        }}
      />
      <Dither
        shader={VEIL_SHADER}
        colors={VEIL_COLORS[to]}
        intensity={cover * 0.72}
        dotSize={2}
        speed={0.55}
        fps={30}
        className="theme-dither-veil__dither"
      />
    </div>
  )
}
