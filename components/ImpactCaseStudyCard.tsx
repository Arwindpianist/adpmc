import { DitherPanel } from "@/components/site/site-dither"
import type { DitherPattern } from "@/components/ui/dither"

type ImpactCaseStudyCardProps = {
  title: string
  description: string
  keyResults: readonly string[]
  /** Stable id for heading + aria + fragment links */
  anchorId: string
  metricsContext: string
  sourceUrl: string
  pattern?: DitherPattern
}

export default function ImpactCaseStudyCard({
  title,
  description,
  keyResults,
  anchorId,
  metricsContext,
  sourceUrl,
  pattern = "moonrise",
}: ImpactCaseStudyCardProps) {
  const headingId = `${anchorId}-heading`
  return (
    <article id={anchorId} className="h-full scroll-mt-24" aria-labelledby={headingId}>
    <DitherPanel
      pattern={pattern}
      className="surface-card-soft flex h-full flex-col rounded-[2rem] p-6 sm:p-8"
      contentClassName="flex h-full flex-col"
    >
      <p className="section-kicker">Impact story</p>
      <h3 id={headingId} className="mt-4 text-2xl font-semibold tracking-[-0.03em] text-heading sm:text-3xl">
        {title}
      </h3>
      <p className="mb-6 mt-4 flex-1 text-sm leading-7 text-muted-foreground sm:text-base">{description}</p>
      <div>
        <h4 className="text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">Success metrics</h4>
        <ul className="space-y-3 list-none pl-0">
          {keyResults.map((line) => (
            <li key={line} className="rounded-[1.5rem] border border-border bg-secondary/70 px-4 py-3 text-sm leading-7 text-heading sm:text-base">
              <strong className="font-semibold text-heading">{line}</strong>
            </li>
          ))}
        </ul>
        <p className="mt-5 border-t border-border pt-5 text-xs leading-6 text-muted-foreground">
          <span className="font-medium text-muted-foreground">Context: </span>
          {metricsContext}{" "}
          <a href={sourceUrl} className="break-all text-foreground underline underline-offset-2 transition hover:text-heading">
            Reference
          </a>
          .
        </p>
      </div>
    </DitherPanel>
    </article>
  )
}
