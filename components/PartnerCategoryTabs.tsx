"use client"

import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { partnerCategoryTabs } from "@/lib/partner-ecosystem"
import { cn } from "@/lib/utils"

export default function PartnerCategoryTabs() {
  const [activeId, setActiveId] = useState(partnerCategoryTabs[0]?.id ?? "hardware")
  const active = partnerCategoryTabs.find((tab) => tab.id === activeId) ?? partnerCategoryTabs[0]

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Partner categories">
        {partnerCategoryTabs.map((tab) => {
          const selected = tab.id === active.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              id={`partner-tab-${tab.id}`}
              aria-selected={selected}
              aria-controls={selected ? `partner-panel-${tab.id}` : undefined}
              tabIndex={selected ? 0 : -1}
              className={cn(
                "min-h-11 rounded-full border px-4 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                selected
                  ? "border-primary/30 bg-primary text-primary-foreground"
                  : "border-border bg-card text-heading hover:border-primary/35"
              )}
              onClick={() => setActiveId(tab.id)}
              onKeyDown={(event) => {
                if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
                event.preventDefault()
                const index = partnerCategoryTabs.findIndex((item) => item.id === tab.id)
                const delta = event.key === "ArrowRight" ? 1 : -1
                const next = partnerCategoryTabs[(index + delta + partnerCategoryTabs.length) % partnerCategoryTabs.length]
                if (next) setActiveId(next.id)
              }}
            >
              {tab.title}
            </button>
          )
        })}
      </div>
      <div
        role="tabpanel"
        id={`partner-panel-${active.id}`}
        aria-labelledby={`partner-tab-${active.id}`}
        className="surface-card-soft mt-6 p-5 md:p-6"
      >
        <h3 className="text-xl font-semibold text-heading">{active.title}</h3>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">{active.description}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {active.items.map((item) => (
            <Badge key={item} variant="secondary" className="normal-case tracking-[0.08em]">
              {item}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  )
}
