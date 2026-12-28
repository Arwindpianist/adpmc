"use client"

import { useEffect, type ReactNode } from "react"

/** SmoothScrollProvider handles the #article-top scroll and focus. */
export default function BackToTop({ className, children }: { className?: string; children: ReactNode }) {
  useEffect(() => {
    if (window.location.hash === "#article-top") window.dispatchEvent(new Event("article-top-ready"))
  }, [])

  return (
    <a href="#article-top" className={className}>
      {children}
    </a>
  )
}
