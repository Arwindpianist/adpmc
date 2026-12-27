import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import ExpandableCard, { DetailList } from "@/components/ExpandableCard"
import PartnerCategoryTabs from "@/components/PartnerCategoryTabs"
import { siteCardPattern } from "@/components/site/dither-patterns"
import { Button } from "@/components/ui/button"
import { authorizedPartnerCards } from "@/lib/partner-ecosystem"

export default function PartnerEcosystemSection({
  showIndexLink = true,
}: {
  showIndexLink?: boolean
}) {
  return (
    <section className="page-pad section-space" aria-labelledby="partner-ecosystem-heading">
      <div className="mx-auto w-full site-width">
        <p className="section-kicker">Partner & Vendor Ecosystem</p>
        <h2 id="partner-ecosystem-heading" className="section-title mt-3">
          Authorized Vendor Designations & Technology Ecosystem
        </h2>
        <p className="lead-copy mt-4">
          Formal partner status is about genuine sourcing, a warranty path, and a support route the buyer can use. The
          remaining catalogue is grouped by the work the office actually needs.
        </p>

        <div className="mt-8">
          <h3 className="card-title">Authorized & Registered Designations</h3>
          <div className="card-grid mt-4 md:grid-cols-2 xl:grid-cols-4">
            {authorizedPartnerCards.map((card, index) => (
              <ExpandableCard
                key={card.id}
                id={`partner-${card.id}`}
                eyebrow={card.designation}
                title={card.name}
                summary={card.summary}
                pattern={siteCardPattern(index)}
              >
                <DetailList title="What this means for the buyer" items={card.buyerMeaning} />
              </ExpandableCard>
            ))}
          </div>
        </div>

        <div className="mt-10">
          <h3 className="card-title">Browse the catalogue by category</h3>
          <p className="mt-3 max-w-[65ch] text-sm leading-7 text-muted-foreground">
            Hardware, networking, local and hybrid AI, surveillance, and cloud tools we actually integrate.
          </p>
          <div className="mt-5">
            <PartnerCategoryTabs />
          </div>
        </div>

        {showIndexLink ? (
          <div className="mt-8">
            <Button asChild variant="secondary">
              <Link href="/partners">
                Open the full partner index
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        ) : null}
      </div>
    </section>
  )
}
