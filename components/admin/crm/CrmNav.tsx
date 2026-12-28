"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { cn } from "@/lib/utils"

const links = [
  { href: "/admin/subscribers", label: "Subscribers" },
  { href: "/admin/subscribers/campaigns", label: "Campaigns" },
]

export default function CrmNav() {
  const pathname = usePathname()
  const onCampaigns = pathname.startsWith("/admin/subscribers/campaigns")
  return (
    <nav aria-label="Subscribers sections" className="flex flex-wrap gap-2">
      {links.map((link) => {
        const active = link.href.endsWith("campaigns") ? onCampaigns : !onCampaigns
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full border px-4 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-heading hover:text-primary"
            )}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
