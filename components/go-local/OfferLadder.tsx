import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import ExpandableCard, { DetailList } from "@/components/ExpandableCard"
import { Button } from "@/components/ui/button"
import type { DitherPattern } from "@/components/ui/dither"
import { offerPackages } from "@/lib/go-local-content"

const packagePatterns: DitherPattern[] = ["meridian", "dunes", "contour", "sunset"]

export default function OfferLadder() {
  return (
    <section id="packages" className="scroll-mt-28 px-4 py-14 sm:px-6 lg:px-10 xl:px-12">
      <div className="mx-auto w-full site-width">
        <p className="section-kicker">Packages</p>
        <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-heading sm:text-4xl">Four office starting points</h2>
        <p className="mt-3 max-w-3xl text-base leading-7 text-muted-foreground">
          Audit, Storage & VM Box, and Local AI Full Stack are illustrative project starting ranges. Managed Care is an
          illustrative monthly retainer. Final scope follows an audit. Open a card for deliverables, timeline, and what
          is out of scope.
        </p>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          {offerPackages.map((item, index) => (
            <ExpandableCard
              key={item.id}
              id={`package-${item.id}`}
              eyebrow={item.priceFrom.includes("illustrative") ? item.priceFrom : `${item.priceFrom} · illustrative`}
              title={item.name}
              summary={item.summary}
              pattern={packagePatterns[index] ?? "meridian"}
              footer={
                <Button asChild>
                  <Link href={`/contact?topic=go-local&package=${item.id}`}>
                    Book this package
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>
              }
            >
              <div>
                <h4 className="text-sm font-semibold text-heading">Timeline</h4>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{item.timeline}</p>
              </div>
              <DetailList title="Exact deliverables" items={item.deliverables} />
              <DetailList title="What’s included" items={item.included} />
              <DetailList title="Out of scope" items={item.outOfScope} />
              <DetailList title="Handover docs" items={item.handover} />
            </ExpandableCard>
          ))}
        </div>
      </div>
    </section>
  )
}
