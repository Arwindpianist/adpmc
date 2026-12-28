"use client"

import { useRef } from "react"
import { usePathname } from "next/navigation"
import { ArrowUpRight } from "lucide-react"

import BrandLogo from "@/components/BrandLogo"
import styles from "@/components/mobile-nav.module.css"
import { MobileNavBackdrop, MobileNavPanel, MobileNavTrigger, useMobileNav, type NavContact } from "@/components/MobileNav"
import ThemeToggle from "@/components/ThemeToggle"
import TransitionLink from "@/components/TransitionLink"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/go-local", label: "Go Local" },
  { href: "/go-local#packages", label: "Packages" },
  { href: "/platforms", label: "Business Apps" },
  { href: "/updates", label: "Focus & Updates" },
  { href: "/about", label: "About" },
] as const

const mobileNavItems = [...navItems, { href: "/contact", label: "Contact" }] as const

const navLinkClass =
  "gpu-layer inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"

export default function Header({ contact }: { contact: NavContact }) {
  const pathname = usePathname()
  const cardRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const backdropRef = useRef<HTMLDivElement>(null)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const nav = useMobileNav(pathname, cardRef, triggerRef, backdropRef, scrollerRef)

  return (
    <>
      <MobileNavBackdrop nav={nav} backdropRef={backdropRef} />
      <header className="sticky top-0 z-40 w-full bg-[color-mix(in_srgb,var(--background)_90%,transparent)] backdrop-blur-xl">
        <div className="page-pad py-3">
          <div
            ref={cardRef}
            className={cn(styles.card, "relative mx-auto w-full site-width p-px")}
            data-phase={nav.mounted ? nav.phase : undefined}
            role={nav.mounted ? "dialog" : undefined}
            aria-modal={nav.mounted ? true : undefined}
            aria-label={nav.mounted ? "Menu" : undefined}
          >
            <div
              aria-hidden
              className={cn(
                styles.bar,
                "liquid-layer gpu-layer pointer-events-none absolute inset-0 rounded-[20px] border border-border bg-card/95 shadow-[0_12px_32px_rgba(var(--shadow-color),0.08)]"
              )}
            />
            <div className="relative z-[2] flex items-center justify-between px-4 py-3 sm:px-5">
              <TransitionLink
                href="/"
                onClick={nav.open ? (event) => nav.navigate(event, "/") : undefined}
                className="flex min-w-0 items-center gap-3 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <BrandLogo priority />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold tracking-[-0.02em] text-heading">
                    Arwindpianist<span className="sr-only"> home</span>
                  </p>
                  <p className="hidden text-[13px] text-muted-foreground sm:block">Private AI and IT for your office</p>
                </div>
              </TransitionLink>

              <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
                {navItems.map((item) => (
                  <TransitionLink
                    key={item.href}
                    href={item.href}
                    className={cn(navLinkClass, pathname === item.href && "bg-primary/10 text-heading")}
                  >
                    {item.label}
                  </TransitionLink>
                ))}
              </nav>

              <div className="hidden items-center gap-3 lg:flex">
                <ThemeToggle />
                <Button asChild size="sm">
                  <TransitionLink href="/contact?topic=go-local">
                    Book an audit
                    <ArrowUpRight className="h-4 w-4" />
                  </TransitionLink>
                </Button>
              </div>

              <div className="flex items-center gap-2 lg:hidden">
                <ThemeToggle />
                <MobileNavTrigger nav={nav} triggerRef={triggerRef} />
              </div>
            </div>
            <MobileNavPanel nav={nav} items={mobileNavItems} pathname={pathname} contact={contact} scrollerRef={scrollerRef} />
          </div>
        </div>
      </header>
    </>
  )
}
