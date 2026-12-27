import ExpandableCard, { DetailList } from "@/components/ExpandableCard"
import { siteCardPattern } from "@/components/site/dither-patterns"
import { deliveryCaseStudies } from "@/lib/delivery-case-studies"

export default function DeliveryCaseStudies({
  heading = "Recent Delivery & Project Metrics",
  intro = "2026 delivery stories described by the nature of the work. Verified figures appear only where we can cite them honestly.",
}: {
  heading?: string
  intro?: string
}) {
  return (
    <section className="px-4 py-14 sm:px-6 lg:px-10 xl:px-12" aria-labelledby="delivery-case-studies-heading">
      <div className="mx-auto w-full site-width">
        <p className="section-kicker">Recent delivery</p>
        <h2 id="delivery-case-studies-heading" className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-heading sm:text-4xl">
          {heading}
        </h2>
        <p className="mt-4 max-w-4xl text-base leading-7 text-muted-foreground">{intro}</p>
        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {deliveryCaseStudies.map((study, index) => (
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
              <p className="text-xs leading-6 text-muted-foreground">
                <span className="font-medium">Context: </span>
                {study.metricsContext}
              </p>
            </ExpandableCard>
          ))}
        </div>
      </div>
    </section>
  )
}
