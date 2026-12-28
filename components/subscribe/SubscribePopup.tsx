"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import { X } from "lucide-react"

import { DitherAccent } from "@/components/site/site-dither"
import SubscribeForm, { SUBSCRIBE_COPY, SUBSCRIBE_HEADING } from "@/components/subscribe/SubscribeForm"
import { SUBSCRIBED_COOKIE } from "@/lib/email/shared"

const STORAGE_KEY = "adpmc-subscribe-dismissed-at"
const DISMISS_MS = 30 * 24 * 60 * 60 * 1000
const DELAY_MS = 20_000
const SCROLL_TRIGGER = 0.45
const CARD_VISIBLE = 0.5

export const isNewsletterPath = (pathname: string) => pathname === "/newsletter" || pathname.startsWith("/newsletter/")

function isSuppressed(): boolean {
  if (document.cookie.split("; ").some((cookie) => cookie.startsWith(`${SUBSCRIBED_COOKIE}=`))) return true
  try {
    const dismissedAt = Number(window.localStorage.getItem(STORAGE_KEY))
    return dismissedAt > 0 && Date.now() - dismissedAt < DISMISS_MS
  } catch {
    return false
  }
}

export function rememberSubscribeDismissal() {
  try {
    window.localStorage.setItem(STORAGE_KEY, String(Date.now()))
  } catch {
    // Storage can be unavailable in private browsing.
  }
}

export default function SubscribePopup() {
  const pathname = usePathname()
  const hidden = isNewsletterPath(pathname)
  const [open, setOpen] = useState(false)
  const panelRef = useRef<HTMLElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (hidden || isSuppressed()) return
    let done = false
    let triggered = false
    const observed = new Set<Element>()

    // A card taller than the screen can't reach 50% of itself, so half the screen also counts.
    const cardVisible = (card: Element) => {
      const rect = card.getBoundingClientRect()
      if (rect.height <= 0) return false
      const shown = Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0)
      return shown >= Math.min(rect.height, window.innerHeight) * CARD_VISIBLE
    }

    const observer = new IntersectionObserver(
      () => {
        if (triggered) show()
      },
      { threshold: [0, 0.25, CARD_VISIBLE, 0.75, 1] }
    )

    const observeCards = () => {
      for (const card of observed) {
        if (card.isConnected) continue
        observer.unobserve(card)
        observed.delete(card)
      }
      for (const card of document.querySelectorAll("[data-subscribe-card]")) {
        if (observed.has(card)) continue
        observed.add(card)
        observer.observe(card)
      }
    }

    const cleanup = () => {
      done = true
      window.clearTimeout(timer)
      window.removeEventListener("scroll", onScroll)
      observer.disconnect()
    }
    const show = () => {
      if (done) return
      triggered = true
      observeCards()
      // Wait while an inline signup card is substantially on screen.
      if ([...observed].some(cardVisible)) return
      cleanup()
      if (!isSuppressed()) setOpen(true)
    }
    const onScroll = () => {
      observeCards()
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (triggered || (max > 0 && window.scrollY / max >= SCROLL_TRIGGER)) show()
    }
    const timer = window.setTimeout(show, DELAY_MS)
    observeCards()
    window.addEventListener("scroll", onScroll, { passive: true })
    return cleanup
  }, [hidden, pathname])

  const close = useCallback(() => {
    rememberSubscribeDismissal()
    const hadFocus = panelRef.current?.contains(document.activeElement)
    setOpen(false)
    if (hadFocus) {
      const target = returnFocusRef.current?.isConnected ? returnFocusRef.current : document.getElementById("main-content")
      if (target) {
        if (!target.hasAttribute("tabindex") && target.id === "main-content") target.setAttribute("tabindex", "-1")
        target.focus({ preventScroll: true })
      }
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) close()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, close])

  if (!open || hidden) return null

  return (
    <section
      ref={panelRef}
      aria-labelledby="subscribe-popup-heading"
      data-lenis-prevent
      onFocus={(event) => {
        const from = event.relatedTarget as HTMLElement | null
        if (from && !event.currentTarget.contains(from)) returnFocusRef.current = from
      }}
      className="subscribe-popup theme-scrollbar fixed inset-x-0 bottom-0 z-30 max-h-[80dvh] overflow-y-auto rounded-t-[20px] border border-border bg-card shadow-[0_-8px_40px_rgba(28,25,21,0.16)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:max-h-[calc(100dvh-8rem)] sm:w-[23rem] sm:rounded-[20px]"
    >
      <DitherAccent pattern="horizon" intensity={0.6} className="h-6 border-b border-border" />
      <button
        type="button"
        onClick={close}
        aria-label="Close email signup"
        className="absolute right-2 top-8 inline-flex h-11 w-11 items-center justify-center rounded-full text-heading hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <X size={18} aria-hidden />
      </button>
      <div className="p-5 pt-4">
        <h2 id="subscribe-popup-heading" className="pr-10 text-lg font-semibold leading-snug text-heading">
          {SUBSCRIBE_HEADING}
        </h2>
        <p className="mb-4 mt-1.5 text-sm leading-5 text-muted-foreground">{SUBSCRIBE_COPY}</p>
        <SubscribeForm source="updates_popup" compact onSubscribed={rememberSubscribeDismissal} />
      </div>
    </section>
  )
}
