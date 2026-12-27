"use client"

import { useState } from "react"
import { usePathname } from "next/navigation"
import { ArrowUpRight, Menu } from "lucide-react"

import BrandLogo from "@/components/BrandLogo"
import MagneticButton from "@/components/MagneticButton"
import ThemeToggle from "@/components/ThemeToggle"
import TransitionLink from "@/components/TransitionLink"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/go-local", label: "Go Local" },
  { href: "/go-local#packages", label: "Packages" },
  { href: "/platforms", label: "Business Apps" },
  { href: "/updates", label: "Focus & Updates" },
  { href: "/about", label: "About" },
] as const

const navLinkClass =
  "gpu-layer inline-flex min-h-11 items-center rounded-full px-4 py-2 text-sm text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"

export default function Header() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6 lg:px-10 xl:px-12">
      <div className="liquid-layer gpu-layer mx-auto flex w-full site-width items-center justify-between rounded-[2rem] border border-border bg-card/95 px-4 py-3 shadow-[0_12px_32px_rgba(var(--shadow-color),0.08)] backdrop-blur-xl sm:px-5">
        <TransitionLink
          href="/"
          className="flex items-center gap-3 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label="Arwindpianist home"
        >
          <BrandLogo priority />
          <div className="hidden sm:block">
            <p className="text-sm font-semibold tracking-[-0.02em] text-heading">Arwindpianist</p>
            <p className="text-xs text-muted-foreground">Private AI and IT for your office</p>
          </div>
        </TransitionLink>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {navItems.map((item) => (
            <MagneticButton key={item.href} intensity={8}>
              <TransitionLink
                href={item.href}
                className={cn(navLinkClass, pathname === item.href && "bg-primary/10 text-heading")}
              >
                {item.label}
              </TransitionLink>
            </MagneticButton>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          <MagneticButton>
            <Button asChild size="sm">
              <TransitionLink href="/contact?topic=go-local">
                Book an audit
                <ArrowUpRight className="h-4 w-4" />
              </TransitionLink>
            </Button>
          </MagneticButton>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Open navigation">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(24rem,calc(100vw-2rem))]">
              <SheetHeader>
                <SheetTitle>Navigate</SheetTitle>
                <SheetDescription>Go Local, packages, business apps, updates, and about.</SheetDescription>
              </SheetHeader>
              <nav className="theme-scrollbar grid max-h-[65vh] gap-2 overflow-y-auto pt-4 pr-1" aria-label="Mobile primary">
                {navItems.map((item) => (
                  <SheetClose asChild key={item.href}>
                    <TransitionLink
                      href={item.href}
                      className={cn(
                        "surface-card rounded-[1.5rem] px-4 py-3.5 text-base font-medium text-foreground transition hover:text-heading",
                        pathname === item.href && "border-primary/35 bg-primary/10 text-heading"
                      )}
                    >
                      {item.label}
                    </TransitionLink>
                  </SheetClose>
                ))}
                <SheetClose asChild>
                  <TransitionLink href="/contact" className="surface-card rounded-[1.5rem] px-4 py-3.5 text-base font-medium text-foreground">
                    Contact
                  </TransitionLink>
                </SheetClose>
              </nav>
              <div className="mt-6 grid gap-3">
                <SheetClose asChild>
                  <MagneticButton className="w-full">
                    <Button asChild className="w-full justify-between">
                      <TransitionLink href="/contact?topic=go-local">
                        Book an audit
                        <ArrowUpRight className="h-4 w-4" />
                      </TransitionLink>
                    </Button>
                  </MagneticButton>
                </SheetClose>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
