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
    <article id={id} className={cn("h-full scroll-mt-28", className)} aria-labelledby={headingId}>
      <DitherPanel
        pattern={pattern}
        className="surface-card-soft flex h-full flex-col overflow-hidden rounded-[2rem] p-6"
        contentClassName="flex h-full flex-col"
      >
        <button
          type="button"
          className="w-full cursor-pointer rounded-2xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
        >
          {eyebrow ? <p className="section-kicker">{eyebrow}</p> : null}
          <span
            id={headingId}
            role="heading"
            aria-level={headingLevel === "h2" ? 2 : 3}
            className={cn("block font-semibold text-heading", eyebrow ? "mt-3 text-xl" : "text-xl")}
          >
            {title}
          </span>
          <span className="mt-3 block text-sm leading-7 text-muted-foreground">{summary}</span>
        </button>
        <button
          type="button"
          className="mt-5 inline-flex min-h-11 items-center gap-2 self-start rounded-full border border-border bg-card px-4 text-sm font-medium text-heading transition hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
        >
          {open ? "Close ▴" : "View details ▾"}
        </button>
        <div
          id={panelId}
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

export function DetailList({ title, items }: { title: string; items: readonly string[] }) {
  return (
    <div>
      <h4 className="text-sm font-semibold text-heading">{title}</h4>
      <ul className="mt-2 space-y-2">
        {items.map((item) => (
          <li key={item} className="rounded-2xl bg-secondary/70 px-4 py-3 text-sm leading-6 text-foreground">
            {item}
          </li>
        ))}
      </ul>
    </div>
  )
}
