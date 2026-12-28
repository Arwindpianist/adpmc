"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"

type Heading = { id: string; text: string }

export default function ArticleToc({
  headings,
  variant,
  footer,
}: {
  headings: Heading[]
  variant: "mobile" | "desktop"
  footer?: ReactNode
}) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "")
  const [headerHeight, setHeaderHeight] = useState(94)
  const navRef = useRef<HTMLElement>(null)
  const detailsRef = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (variant !== "desktop") return
    const header = navRef.current?.closest(".site-shell")?.querySelector(":scope > header")
    if (!header) return
    const observer = new ResizeObserver(() => {
      const height = Math.round(header.getBoundingClientRect().height)
      if (height > 0) setHeaderHeight(height)
    })
    observer.observe(header)
    return () => observer.disconnect()
  }, [variant])

  useEffect(() => {
    if (headings.length === 0) return
    const scope: ParentNode = navRef.current?.closest("article") ?? document
    const elements = headings
      .map((heading) => scope.querySelector<HTMLElement>(`#${CSS.escape(heading.id)}`))
      .filter((node): node is HTMLElement => Boolean(node))
    if (elements.length === 0) return

    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.3
      let current = elements[0]
      for (const element of elements) {
        if (element.getBoundingClientRect().top > line) break
        current = element
      }
      setActiveId(current.id)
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
    }
  }, [headings])

  if (headings.length === 0) return null

  function onSelect(id: string) {
    setActiveId(id)
    if (variant !== "mobile") return
    const details = detailsRef.current
    if (details) details.open = false
    const target = navRef.current?.closest("article")?.querySelector<HTMLElement>(`#${CSS.escape(id)}`)
    if (!target) return
    target.setAttribute("tabindex", "-1")
    target.focus({ preventScroll: true })
  }

  const list = (
    <ol className="space-y-1">
      {headings.map((heading, index) => {
        const active = heading.id === activeId
        return (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              onClick={() => onSelect(heading.id)}
              className={`relative flex min-h-11 items-start gap-3 rounded-r-[8px] px-3 py-3 before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:rounded-full text-sm leading-5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${
                active
                  ? "bg-primary/10 font-medium text-heading before:bg-primary"
                  : "text-muted-foreground hover:text-heading"
              }`}
              aria-current={active ? "location" : undefined}
            >
              <span aria-hidden className="shrink-0 text-xs font-semibold leading-5 tabular-nums text-primary">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0">{heading.text}</span>
            </a>
          </li>
        )
      })}
    </ol>
  )

  if (variant === "mobile") {
    return (
      <details ref={detailsRef} className="group surface-card-soft px-4 py-1">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-lg font-medium text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary [&::-webkit-details-marker]:hidden">
          <span className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            On this page
            <span className="text-sm font-normal text-muted-foreground">
              {headings.length} {headings.length === 1 ? "section" : "sections"}
            </span>
          </span>
          <ChevronDown
            size={20}
            aria-hidden
            className="shrink-0 text-primary transition-transform group-open:rotate-180 motion-reduce:transition-none"
          />
        </summary>
        <nav ref={navRef} aria-label="On this page" className="pb-3 pt-1">
          {list}
        </nav>
      </details>
    )
  }

  return (
    <div
      className="theme-scrollbar sticky -m-2 space-y-4 overflow-y-auto p-2"
      style={{
        top: `calc(${headerHeight}px + 0.5rem)`,
        maxHeight: `calc(100vh - ${headerHeight}px - 1rem)`,
      }}
    >
      <nav ref={navRef} aria-label="On this page" className="surface-card-soft p-4">
        <p className="section-kicker">On this page</p>
        <div className="mt-3">{list}</div>
      </nav>
      {footer}
    </div>
  )
}
