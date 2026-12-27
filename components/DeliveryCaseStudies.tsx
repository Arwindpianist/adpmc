import Link from "next/link"

import ExpandableCard, { DetailList } from "@/components/ExpandableCard"
import { siteCardPattern } from "@/components/site/dither-patterns"
import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"
import { deliveryCaseStudies } from "@/lib/delivery-case-studies"

const featuredIds = ["case-lidar-analytics", "case-fleet-telemetry", "case-training-portal"] as const

export default function DeliveryCaseStudies({
  heading = "Recent Delivery & Project Metrics",
  intro = "2026 delivery stories described by the nature of the work. Verified figures appear only where we can cite them honestly.",
  featuredOnly = false,
}: {
  heading?: string
  intro?: string
  featuredOnly?: boolean
}) {
  const studies = featuredOnly
    ? featuredIds
        .map((id) => deliveryCaseStudies.find((study) => study.anchorId === id))
        .filter((study): study is (typeof deliveryCaseStudies)[number] => Boolean(study))
    : deliveryCaseStudies

  return (
    <section className="page-pad section-space" aria-labelledby="delivery-case-studies-heading">
      <div className="mx-auto w-full site-width">
        <p className="section-kicker">Recent delivery</p>
        <h2 id="delivery-case-studies-heading" className="section-title mt-3">
          {heading}
        </h2>
        <p className="lead-copy mt-4">{intro}</p>
        {featuredOnly ? (
          <div className="card-grid mt-8 lg:grid-cols-3">
            {studies.map((study, index) => (
              <Link key={study.anchorId} href={`/projects#${study.anchorId}`} className="block">
                <DitherPanel pattern={siteCardPattern(index)} className="surface-card-soft h-full p-5 md:p-6">
                  <p className="section-kicker">{study.year}</p>
                  <h3 className="card-title mt-3">{study.title}</h3>
                  <p className="mt-3 line-clamp-3 text-base leading-[1.6] text-muted-foreground">{study.summary}</p>
                </DitherPanel>
              </Link>
            ))}
          </div>
        ) : (
          <div className="card-grid mt-8 lg:grid-cols-2">
            {studies.map((study, index) => (
              <ExpandableCard
                key={study.anchorId}
                id={study.anchorId}
                eyebrow={study.year}
                title={study.title}
                summary={study.summary}
                pattern={siteCardPattern(index)}
              >
                <div>
                  <h4 className="text-sm font-semibold text-heading">Challenge</h4>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{study.challenge}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-heading">What we built</h4>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{study.built}</p>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-heading">Business impact</h4>
                  <p className="mt-2 text-sm leading-7 text-muted-foreground">{study.impact}</p>
                </div>
                {study.keyResults.length > 0 ? <DetailList title="Verified metrics" items={study.keyResults} /> : null}
                <p className="text-[13px] leading-6 text-muted-foreground">
                  <span className="font-medium">Context: </span>
                  {study.metricsContext}
                </p>
              </ExpandableCard>
            ))}
          </div>
        )}
        {featuredOnly ? (
          <div className="mt-6">
            <Button asChild variant="secondary">
              <Link href="/projects">All case studies</Link>
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  )
}
