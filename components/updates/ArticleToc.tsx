"use client"

import { useEffect, useRef, useState } from "react"

type Heading = { id: string; text: string }

export default function ArticleToc({
  headings,
  variant,
}: {
  headings: Heading[]
  variant: "mobile" | "desktop"
}) {
  const [activeId, setActiveId] = useState(headings[0]?.id ?? "")
  const [headerHeight, setHeaderHeight] = useState(94)
  const navRef = useRef<HTMLElement>(null)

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
    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((node): node is HTMLElement => Boolean(node))

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id)
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: [0, 0.25, 0.5, 1] }
    )

    for (const element of elements) observer.observe(element)
    return () => observer.disconnect()
  }, [headings])

  if (headings.length === 0) return null

  const list = (
    <ol className="space-y-1">
      {headings.map((heading) => {
        const active = heading.id === activeId
        return (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className={`flex min-h-11 items-center rounded-lg px-3 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                active ? "bg-primary/10 font-medium text-heading" : "text-muted-foreground hover:text-heading"
              }`}
              aria-current={active ? "location" : undefined}
            >
              {heading.text}
            </a>
          </li>
        )
      })}
    </ol>
  )

  if (variant === "mobile") {
    return (
      <details className="surface-card-soft p-4">
        <summary className="flex min-h-11 cursor-pointer list-none items-center font-medium text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          On this page
        </summary>
        <nav aria-label="On this page" className="mt-3">
          {list}
        </nav>
      </details>
    )
  }

  return (
    <nav
      ref={navRef}
      aria-label="On this page"
      className="surface-card-soft theme-scrollbar sticky overflow-y-auto p-4"
      style={{
        top: `calc(${headerHeight}px + 1rem)`,
        maxHeight: `calc(100vh - ${headerHeight}px - 2rem)`,
      }}
    >
      <p className="section-kicker">On this page</p>
      <div className="mt-3">{list}</div>
    </nav>
  )
}
