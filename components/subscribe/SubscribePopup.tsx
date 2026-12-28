"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { X } from "lucide-react"

import { DitherAccent } from "@/components/site/site-dither"
import SubscribeForm, { SUBSCRIBE_COPY, SUBSCRIBE_HEADING } from "@/components/subscribe/SubscribeForm"
import { SUBSCRIBED_COOKIE } from "@/lib/email/shared"

const STORAGE_KEY = "adpmc-subscribe-dismissed-at"
const DISMISS_MS = 30 * 24 * 60 * 60 * 1000
const DELAY_MS = 20_000
const SCROLL_TRIGGER = 0.45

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
  const [open, setOpen] = useState(false)
  const panelRef = useRef<HTMLElement>(null)
  const returnFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (isSuppressed()) return
    let done = false
    let triggered = false
    const cleanup = () => {
      done = true
      window.clearTimeout(timer)
      window.removeEventListener("scroll", onScroll)
    }
    const inlineCardVisible = () =>
      [...document.querySelectorAll("[data-subscribe-card]")].some((card) => {
        const rect = card.getBoundingClientRect()
        return rect.height > 0 && rect.top < window.innerHeight && rect.bottom > 0
      })
    const show = () => {
      if (done) return
      triggered = true
      // Wait while the inline signup card is already on screen.
      if (inlineCardVisible()) return
      cleanup()
      if (!isSuppressed()) setOpen(true)
    }
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      if (triggered || (max > 0 && window.scrollY / max >= SCROLL_TRIGGER)) show()
    }
    const timer = window.setTimeout(show, DELAY_MS)
    window.addEventListener("scroll", onScroll, { passive: true })
    return cleanup
  }, [])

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

  if (!open) return null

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
