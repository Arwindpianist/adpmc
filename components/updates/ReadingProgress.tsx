"use client"

import { useEffect, useRef } from "react"

export default function ReadingProgress() {
  const anchorRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const anchor = anchorRef.current
    const header = anchor?.closest(".site-shell")?.querySelector<HTMLElement>(":scope > header")
    const target = anchor?.closest("article")?.querySelector<HTMLElement>("[data-reading-body]")
    if (!header || !target) return

    const track = document.createElement("div")
    track.setAttribute("aria-hidden", "true")
    track.className = "reading-progress"
    const bar = document.createElement("div")
    bar.className = "reading-progress-bar"
    track.appendChild(bar)
    header.appendChild(track)

    let frame = 0
    const update = () => {
      frame = 0
      const rect = target.getBoundingClientRect()
      const start = header.getBoundingClientRect().height
      const distance = Math.max(1, rect.height - (window.innerHeight - start))
      const progress = Math.min(1, Math.max(0, (start - rect.top) / distance))
      bar.style.transform = `scaleX(${progress})`
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener("scroll", schedule, { passive: true })
    window.addEventListener("resize", schedule)
    return () => {
      window.removeEventListener("scroll", schedule)
      window.removeEventListener("resize", schedule)
      if (frame) window.cancelAnimationFrame(frame)
      track.remove()
    }
  }, [])

  return <span ref={anchorRef} hidden />
}
