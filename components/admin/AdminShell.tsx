"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { logoutAction } from "@/app/admin/actions"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const tabs = [
  { href: "/admin", label: "Updates", prefix: "/admin/updates" },
  { href: "/admin/subscribers", label: "Subscribers", prefix: "/admin/subscribers" },
] as const

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-background">
      <a href="#admin-main" className="skip-link">
        Skip to content
      </a>
      <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="border-b border-border bg-card lg:min-h-screen lg:border-b-0 lg:border-r">
          <div className="flex items-center justify-between gap-3 px-4 py-4 lg:block">
            <div>
              <p className="section-kicker">Admin</p>
              <p className="mt-1 text-sm font-semibold text-heading">Focus & Updates</p>
            </div>
            <form action={logoutAction} className="lg:mt-6">
              <Button type="submit" variant="secondary" size="sm">
                Log out
              </Button>
            </form>
          </div>
          <nav aria-label="Admin" className="flex gap-2 overflow-x-auto px-4 pb-4 lg:flex-col">
            {tabs.map((tab) => {
              const active = pathname === tab.href || pathname.startsWith(tab.prefix)
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "bg-primary/10 font-medium text-heading" : "text-foreground hover:text-primary"
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {tab.label}
                </Link>
              )
            })}
          </nav>
        </aside>
        <main id="admin-main" className="min-w-0 px-4 py-6 md:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
