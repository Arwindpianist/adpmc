"use client"

import { useId, useState, type ReactNode } from "react"

import { DitherPanel } from "@/components/site/site-dither"
import type { DitherPattern } from "@/components/ui/dither"
import { cn } from "@/lib/utils"

type ExpandableCardProps = {
  id?: string
  eyebrow?: string
  title: string
  summary: string
  pattern?: DitherPattern
  children: ReactNode
  footer?: ReactNode
  className?: string
  headingLevel?: "h2" | "h3"
}

export default function ExpandableCard({
  id,
  eyebrow,
  title,
  summary,
  pattern = "clouds",
  children,
  footer,
  className,
  headingLevel = "h3",
}: ExpandableCardProps) {
  const reactId = useId()
  const panelId = `${id ?? reactId}-details`
  const headingId = `${id ?? reactId}-heading`
  const [open, setOpen] = useState(false)
  const toggle = () => setOpen((current) => !current)

  return (
    <article id={id} className={cn("scroll-mt-28", className)} aria-labelledby={headingId}>
      <DitherPanel
        pattern={pattern}
        className="surface-card-soft flex flex-col p-5 md:p-6"
        contentClassName="flex flex-col"
      >
        <button
          type="button"
          className="-mx-5 -mt-5 w-[calc(100%+2.5rem)] cursor-pointer rounded-t-[20px] px-5 pb-1 pt-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:-mx-6 md:-mt-6 md:w-[calc(100%+3rem)] md:px-6 md:pt-6"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
        >
          {eyebrow ? <p className="section-kicker">{eyebrow}</p> : null}
          <span
            id={headingId}
            role="heading"
            aria-level={headingLevel === "h2" ? 2 : 3}
            className={cn("card-title block", eyebrow ? "mt-3" : "")}
          >
            {title}
          </span>
          <span className="mt-3 block text-base leading-[1.6] text-muted-foreground">{summary}</span>
          <span className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-heading">
            {open ? "Close ▴" : "View details ▾"}
          </span>
        </button>
        <div
          id={panelId}
          inert={!open}
          aria-hidden={!open}
          className={cn(
            "grid overflow-hidden transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none",
            open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          )}
        >
          <div className="overflow-hidden">
            <div className="mt-5 space-y-4 border-t border-border pt-5 text-sm leading-7 text-foreground">{children}</div>
            {footer ? <div className="mt-5">{footer}</div> : null}
          </div>
        </div>
      </DitherPanel>
    </article>
  )
}

export function DetailList({
  title,
  items,
  chips = false,
}: {
  title: string
  items: readonly string[]
  chips?: boolean
}) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-heading">{title}</h4>
      {chips ? (
        <ul className="mt-2 flex flex-wrap gap-2">
          {items.map((item) => (
            <li key={item} className="rounded-full border border-border bg-secondary/70 px-3 py-1.5 text-[13px] leading-5 text-foreground">
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-2 space-y-2">
          {items.map((item) => (
            <li key={item} className="rounded-2xl bg-secondary/70 px-4 py-3 text-sm leading-6 text-foreground">
              {item}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
