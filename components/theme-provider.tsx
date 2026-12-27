"use client"

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react"

import { ThemeTransition } from "@/components/theme-transition"
import {
  applyTheme,
  prefersReducedMotion,
  readResolvedTheme,
  readThemePreference,
  resolveTheme,
  storeThemePreference,
  type ResolvedTheme,
  type ThemePreference,
} from "@/lib/theme"

type ThemeContextValue = {
  preference: ThemePreference
  resolvedTheme: ResolvedTheme
  setPreference: (preference: ThemePreference) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>("system")
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light")
  const [veilTo, setVeilTo] = useState<ResolvedTheme | null>(null)
  const pendingPreference = useRef<ThemePreference | null>(null)
  const transitioning = useRef(false)

  const commitTheme = useCallback((next: ThemePreference) => {
    applyTheme(next)
    setResolvedTheme(resolveTheme(next))
  }, [])

  const beginTransition = useCallback(
    (next: ThemePreference) => {
      const resolved = resolveTheme(next)
      const current = readResolvedTheme()

      setPreferenceState(next)
      storeThemePreference(next)

      if (resolved === current || prefersReducedMotion()) {
        transitioning.current = false
        pendingPreference.current = null
        setVeilTo(null)
        commitTheme(next)
        return
      }

      pendingPreference.current = next
      transitioning.current = true
      setVeilTo(resolved)
    },
    [commitTheme]
  )

  useEffect(() => {
    const stored = readThemePreference()
    setPreferenceState(stored)
    setResolvedTheme(resolveTheme(stored))
    applyTheme(stored)

    const media = window.matchMedia("(prefers-color-scheme: dark)")
    const onSystemChange = () => {
      const current = readThemePreference()
      if (current !== "system" || transitioning.current) return
      beginTransition("system")
    }

    media.addEventListener("change", onSystemChange)
    return () => media.removeEventListener("change", onSystemChange)
  }, [beginTransition])

  const setPreference = useCallback(
    (next: ThemePreference) => {
      if (transitioning.current) return
      beginTransition(next)
    },
    [beginTransition]
  )

  const onCovered = useCallback(() => {
    const next = pendingPreference.current
    if (!next) return
    commitTheme(next)
  }, [commitTheme])

  const onDone = useCallback(() => {
    pendingPreference.current = null
    transitioning.current = false
    setVeilTo(null)
  }, [])

  const value = useMemo(
    () => ({ preference, resolvedTheme, setPreference }),
    [preference, resolvedTheme, setPreference]
  )

  return (
    <ThemeContext.Provider value={value}>
      {children}
      {veilTo ? (
        <ThemeTransition key={veilTo} to={veilTo} onCovered={onCovered} onDone={onDone} />
      ) : null}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider")
  }
  return context
}
