"use client"

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type RefObject } from "react"
import { useRouter } from "next/navigation"
import { ArrowRight, ArrowUpRight } from "lucide-react"

import styles from "@/components/mobile-nav.module.css"
import { DitherAccent } from "@/components/site/site-dither"
import TransitionLink, { isModifiedEvent, pushWithTransition } from "@/components/TransitionLink"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export const MOBILE_NAV_ID = "mobile-nav-panel"

export type NavItem = { href: string; label: string }
export type NavContact = { email: string; phone: string; phoneHref: string }
export type NavPhase = "closed" | "open" | "closing"

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

function isInPopper(target: EventTarget | null) {
  return target instanceof Element && Boolean(target.closest("[data-radix-popper-content-wrapper]"))
}

function lockScroll(scroller: HTMLElement | null) {
  const html = document.documentElement
  const body = document.body
  // Lock on body: overflow hidden on <html> throws off Radix popper placement.
  const previous = {
    overflow: body.style.overflow,
    paddingRight: body.style.paddingRight,
    overscroll: body.style.overscrollBehavior,
  }
  const scrollbar = window.matchMedia("(pointer: coarse)").matches ? 0 : window.innerWidth - html.clientWidth
  body.style.overflow = "hidden"
  body.style.overscrollBehavior = "none"
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
  window.dispatchEvent(new CustomEvent("site-scroll-lock", { detail: true }))

  let startY = 0
  const onTouchStart = (event: TouchEvent) => {
    startY = event.touches[0]?.clientY ?? 0
  }
  const onTouchMove = (event: TouchEvent) => {
    if (event.touches.length > 1 || !event.cancelable) return
    const target = event.target
    if (isInPopper(target)) return
    if (scroller && target instanceof Node && scroller.contains(target)) {
      const max = scroller.scrollHeight - scroller.clientHeight
      if (max > 0) {
        const delta = startY - (event.touches[0]?.clientY ?? startY)
        const atTop = scroller.scrollTop <= 0 && delta < 0
        const atBottom = scroller.scrollTop >= max - 1 && delta > 0
        if (!atTop && !atBottom) return
      }
    }
    event.preventDefault()
  }
  document.addEventListener("touchstart", onTouchStart, { passive: true })
  document.addEventListener("touchmove", onTouchMove, { passive: false })

  return () => {
    document.removeEventListener("touchstart", onTouchStart)
    document.removeEventListener("touchmove", onTouchMove)
    body.style.overflow = previous.overflow
    body.style.paddingRight = previous.paddingRight
    body.style.overscrollBehavior = previous.overscroll
    window.dispatchEvent(new CustomEvent("site-scroll-lock", { detail: false }))
  }
}

export function useMobileNav(
  pathname: string,
  cardRef: RefObject<HTMLDivElement | null>,
  triggerRef: RefObject<HTMLButtonElement | null>,
  backdropRef: RefObject<HTMLDivElement | null>,
  scrollerRef: RefObject<HTMLDivElement | null>
) {
  const router = useRouter()
  const [phase, setPhase] = useState<NavPhase>("closed")
  const [lastPath, setLastPath] = useState(pathname)
  const pendingHref = useRef<string | null>(null)

  if (lastPath !== pathname) {
    setLastPath(pathname)
    if (phase === "open") setPhase("closing")
  }

  const mounted = phase !== "closed"
  const open = phase === "open"

  const close = useCallback(() => {
    setPhase((current) => (current === "open" ? "closing" : current))
  }, [])

  const toggle = useCallback(() => {
    pendingHref.current = null
    setPhase((current) => (current === "open" ? "closing" : "open"))
  }, [])

  const navigate = useCallback(
    (event: MouseEvent<HTMLAnchorElement>, href: string) => {
      if (isModifiedEvent(event)) return
      event.preventDefault()
      event.stopPropagation()
      pendingHref.current = href
      close()
    },
    [close]
  )

  useLayoutEffect(() => {
    if (!mounted) return
    const card = cardRef.current
    if (!card) return
    const header = card.closest("header")
    const unlock = lockScroll(scrollerRef.current)

    // aria-hidden rather than inert: inert forces a full style recalc of the page.
    const hidden: HTMLElement[] = []
    for (const sibling of Array.from(header?.parentElement?.children ?? [])) {
      if (
        sibling instanceof HTMLElement &&
        sibling !== header &&
        sibling !== backdropRef.current &&
        !sibling.hasAttribute("aria-hidden")
      ) {
        sibling.setAttribute("aria-hidden", "true")
        hidden.push(sibling)
      }
    }

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target
      if (!(target instanceof Node) || card.contains(target) || isInPopper(target)) return
      if (hidden.some((node) => node.contains(target))) triggerRef.current?.focus({ preventScroll: true })
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (event.defaultPrevented || isInPopper(event.target)) return
        event.preventDefault()
        close()
        return
      }
      if (event.key !== "Tab" || isInPopper(event.target)) return
      const focusable = Array.from(card.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (node) => node.getClientRects().length > 0
      )
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement
      if (!card.contains(active)) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && active === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && active === last) {
        event.preventDefault()
        first.focus()
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target
      if (!(target instanceof Node) || card.contains(target) || isInPopper(target)) return
      close()
    }

    const desktop = window.matchMedia("(min-width: 1024px)")
    const onDesktop = () => {
      if (desktop.matches) setPhase("closed")
    }

    document.addEventListener("focusin", onFocusIn)
    document.addEventListener("keydown", onKeyDown)
    document.addEventListener("pointerdown", onPointerDown)
    desktop.addEventListener("change", onDesktop)

    return () => {
      document.removeEventListener("focusin", onFocusIn)
      document.removeEventListener("keydown", onKeyDown)
      document.removeEventListener("pointerdown", onPointerDown)
      desktop.removeEventListener("change", onDesktop)
      for (const node of hidden) node.removeAttribute("aria-hidden")
      unlock()
    }
  }, [mounted, close, cardRef, triggerRef, backdropRef, scrollerRef])

  useEffect(() => {
    if (phase !== "closing") return
    const timer = window.setTimeout(() => setPhase("closed"), prefersReducedMotion() ? 160 : 280)
    return () => window.clearTimeout(timer)
  }, [phase])

  const wasMounted = useRef(false)
  useEffect(() => {
    if (mounted) {
      wasMounted.current = true
      return
    }
    if (!wasMounted.current) return
    wasMounted.current = false

    const trigger = triggerRef.current
    if (trigger && !window.matchMedia("(min-width: 1024px)").matches) trigger.focus({ preventScroll: true })

    const href = pendingHref.current
    pendingHref.current = null
    if (!href) return

    const url = new URL(href, window.location.href)
    if (url.pathname === window.location.pathname && url.hash) {
      // Hand same-page anchors to SmoothScrollProvider's click handler.
      const anchor = document.createElement("a")
      anchor.href = href
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      return
    }
    if (url.pathname === window.location.pathname && url.search === window.location.search) return
    pushWithTransition(router, href)
  }, [mounted, router, triggerRef])

  return { phase, open, mounted, toggle, close, navigate }
}

export function MobileNavTrigger({
  nav,
  triggerRef,
}: {
  nav: ReturnType<typeof useMobileNav>
  triggerRef: RefObject<HTMLButtonElement | null>
}) {
  return (
    <Button
      ref={triggerRef}
      type="button"
      variant="outline"
      size="icon"
      aria-label={nav.open ? "Close menu" : "Open menu"}
      aria-expanded={nav.open}
      aria-controls={MOBILE_NAV_ID}
      aria-haspopup="dialog"
      onClick={nav.toggle}
    >
      <span className={styles.icon} data-open={nav.open} aria-hidden>
        <span />
        <span />
      </span>
    </Button>
  )
}

export function MobileNavBackdrop({
  nav,
  backdropRef,
}: {
  nav: ReturnType<typeof useMobileNav>
  backdropRef: RefObject<HTMLDivElement | null>
}) {
  if (!nav.mounted) return null
  return (
    <div
      ref={backdropRef}
      aria-hidden
      data-phase={nav.phase}
      className={cn(styles.backdrop, "backdrop-blur-sm lg:hidden")}
      onClick={nav.close}
    />
  )
}

function isActive(pathname: string, href: string) {
  if (href.includes("#")) return false
  return pathname === href || (href === "/updates" && pathname.startsWith("/updates/"))
}

const stagger = (index: number) => ({ "--i": index }) as CSSProperties

const footerLinkClass =
  "inline-flex min-h-9 max-w-full items-center rounded-sm text-[13px] text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

export function MobileNavPanel({
  nav,
  items,
  pathname,
  contact,
  scrollerRef,
}: {
  nav: ReturnType<typeof useMobileNav>
  items: readonly NavItem[]
  pathname: string
  contact: NavContact
  scrollerRef: RefObject<HTMLDivElement | null>
}) {
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const router = useRouter()

  if (!nav.mounted) return <div id={MOBILE_NAV_ID} hidden />

  const moveIndicator = (row: HTMLElement) => {
    const indicator = indicatorRef.current
    if (!indicator) return
    const item = row.parentElement ?? row
    const y = item.offsetTop + (item.offsetHeight - indicator.offsetHeight) / 2
    indicator.dataset.snap = indicator.dataset.visible === "true" ? "false" : "true"
    indicator.style.setProperty("--y", `${y}px`)
    indicator.dataset.visible = "true"
  }

  const hideIndicator = () => {
    if (indicatorRef.current) indicatorRef.current.dataset.visible = "false"
  }

  const last = items.length

  return (
    <div id={MOBILE_NAV_ID} className={cn(styles.frame, "lg:hidden")}>
      <div className={styles.surface}>
        <div className={styles.body}>
          <DitherAccent pattern="waves" intensity={0.6} className={styles.dither} />
          <div className={styles.content}>
            <div ref={scrollerRef} data-lenis-prevent className={cn(styles.scroller, "theme-scrollbar px-3 pb-3 pt-2 sm:px-4")}>
              <nav aria-label="Mobile primary">
                <div className="relative" onPointerLeave={hideIndicator}>
                  <span ref={indicatorRef} aria-hidden className={styles.indicator} />
                  <ul className="relative">
                    {items.map((item, index) => {
                      const active = isActive(pathname, item.href)
                      return (
                        <li key={item.href} className={cn(styles.row, styles.item)} style={stagger(index)}>
                          <TransitionLink
                            href={item.href}
                            prefetch={false}
                            aria-current={active ? "page" : undefined}
                            onClick={(event) => nav.navigate(event, item.href)}
                            onPointerEnter={(event) => {
                              if (event.pointerType === "mouse") moveIndicator(event.currentTarget)
                            }}
                            onPointerDown={(event) => {
                              moveIndicator(event.currentTarget)
                              router.prefetch(item.href)
                            }}
                            onPointerCancel={hideIndicator}
                            onFocus={(event) => {
                              if (event.currentTarget.matches(":focus-visible")) moveIndicator(event.currentTarget)
                            }}
                            onBlur={hideIndicator}
                            className={cn(
                              styles.link,
                              "flex min-h-14 items-center justify-between gap-3 rounded-full px-4 text-lg font-medium tracking-[-0.01em] text-foreground transition-colors hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                              active && "text-heading"
                            )}
                          >
                            <span className="flex min-w-0 items-center gap-2.5">
                              <span className="truncate">{item.label}</span>
                              {active ? <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-primary" /> : null}
                            </span>
                            <ArrowRight
                              aria-hidden
                              className={cn(styles.arrow, "h-4 w-4 shrink-0", active ? "text-primary" : "text-muted-foreground")}
                            />
                          </TransitionLink>
                        </li>
                      )
                    })}
                  </ul>
                </div>
              </nav>

              <div className={cn(styles.item, "mt-3 px-1")} style={stagger(last)}>
                <Button asChild size="lg" className={cn(styles.cta, "cta-beam-once w-full justify-between")}>
                  <TransitionLink
                    href="/contact?topic=go-local"
                    prefetch={false}
                    onClick={(event) => nav.navigate(event, "/contact?topic=go-local")}
                  >
                    Book an audit
                    <ArrowUpRight aria-hidden className="h-4 w-4" />
                  </TransitionLink>
                </Button>
              </div>

              <div className={cn(styles.item, "mt-2 px-4")} style={stagger(last)}>
                <TransitionLink
                  href="/newsletter"
                  prefetch={false}
                  aria-current={pathname === "/newsletter" ? "page" : undefined}
                  onClick={(event) => nav.navigate(event, "/newsletter")}
                  className={cn(footerLinkClass, "font-medium text-heading")}
                >
                  Join the newsletter
                </TransitionLink>
                <div className="flex flex-wrap gap-x-4">
                  <a href={`mailto:${contact.email}`} className={footerLinkClass}>
                    <span className="truncate">{contact.email}</span>
                  </a>
                  <a href={contact.phoneHref} className={footerLinkClass}>
                    {contact.phone}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
