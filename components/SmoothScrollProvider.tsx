"use client"

import { useEffect, type ReactNode } from "react"
import Lenis from "lenis"

const mq = "(min-width: 768px)"

function scrollToHash(lenis: Lenis | null, hash: string) {
  const id = hash.replace(/^#/, "")
  if (!id) return
  const el = document.getElementById(id)
  if (!el) return
  if (lenis) {
    lenis.scrollTo(el, { offset: -96 })
  } else {
    el.scrollIntoView({ behavior: "smooth", block: "start" })
  }
}

export default function SmoothScrollProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return

    let lenis: Lenis | null = null

    const start = () => {
      if (!window.matchMedia(mq).matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        lenis?.destroy()
        lenis = null
        return
      }
      if (lenis) return
      lenis = new Lenis({
        autoRaf: true,
        smoothWheel: true,
        syncTouch: false,
        lerp: 0.085,
      })
    }

    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      const anchor = target?.closest("a")
      if (!anchor) return
      const href = anchor.getAttribute("href")
      if (!href || !href.includes("#")) return
      const url = new URL(anchor.href, window.location.href)
      if (url.origin !== window.location.origin) return
      if (url.pathname !== window.location.pathname) return
      if (!url.hash) return
      event.preventDefault()
      history.pushState(null, "", url.hash)
      scrollToHash(lenis, url.hash)
    }

    const onHash = () => scrollToHash(lenis, window.location.hash)

    const m = window.matchMedia(mq)
    start()
    m.addEventListener("change", start)
    document.addEventListener("click", onClick)
    window.addEventListener("hashchange", onHash)
    if (window.location.hash) {
      window.setTimeout(onHash, 50)
    }

    return () => {
      m.removeEventListener("change", start)
      document.removeEventListener("click", onClick)
      window.removeEventListener("hashchange", onHash)
      lenis?.destroy()
      lenis = null
    }
  }, [])

  return <>{children}</>
}
