"use client"

import { useEffect, type ReactNode } from "react"
import Lenis from "lenis"

const mq = "(min-width: 768px)"

function scrollToHash(lenis: Lenis | null, hash: string, immediate = false, focus = false) {
  const id = hash.replace(/^#/, "")
  if (!id) return
  if (id === "article-top") {
    const article = [...document.querySelectorAll<HTMLElement>("#article-top")].find(
      (node) => node.getClientRects().length > 0
    )
    if (!article) return
    if (focus) article.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true })
    if (lenis) {
      lenis.scrollTo(0, { immediate, force: true })
    } else {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      window.scrollTo({ top: 0, behavior: immediate || reduce ? "instant" : "smooth" })
    }
    return
  }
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
      scrollToHash(lenis, url.hash, false, true)
    }

    const onHash = () => scrollToHash(lenis, window.location.hash)
    const onArticleTop = () => {
      if (window.location.hash === "#article-top") scrollToHash(lenis, "#article-top", true)
    }

    const onScrollLock = (event: Event) => {
      if ((event as CustomEvent<boolean>).detail) lenis?.stop()
      else lenis?.start()
    }

    const m = window.matchMedia(mq)
    start()
    window.addEventListener("site-scroll-lock", onScrollLock)
    m.addEventListener("change", start)
    document.addEventListener("click", onClick)
    window.addEventListener("hashchange", onHash)
    window.addEventListener("article-top-ready", onArticleTop)
    if (window.location.hash === "#article-top") {
      onArticleTop()
    } else if (window.location.hash) {
      window.setTimeout(onHash, 50)
    }

    return () => {
      m.removeEventListener("change", start)
      window.removeEventListener("site-scroll-lock", onScrollLock)
      document.removeEventListener("click", onClick)
      window.removeEventListener("hashchange", onHash)
      window.removeEventListener("article-top-ready", onArticleTop)
      lenis?.destroy()
      lenis = null
    }
  }, [])

  return <>{children}</>
}
