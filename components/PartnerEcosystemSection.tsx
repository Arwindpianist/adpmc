import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import ExpandableCard, { DetailList } from "@/components/ExpandableCard"
import PartnerCategoryTabs from "@/components/PartnerCategoryTabs"
import { siteCardPattern } from "@/components/site/dither-patterns"
import { Button } from "@/components/ui/button"
import { authorizedPartnerCards, partnerEcosystemPartnerCount } from "@/lib/partner-ecosystem"

export default function PartnerEcosystemSection({
  showIndexLink = true,
}: {
  showIndexLink?: boolean
}) {
  return (
    <section className="px-4 py-14 sm:px-6 lg:px-10 xl:px-12" aria-labelledby="partner-ecosystem-heading">
      <div className="mx-auto w-full site-width">
        <p className="section-kicker">Partner & Vendor Ecosystem</p>
        <h2 id="partner-ecosystem-heading" className="mt-3 text-3xl font-semibold tracking-[-0.03em] text-heading sm:text-4xl">
          {`Authorized designations first, then the rest of the ${partnerEcosystemPartnerCount}-name catalogue`}
        </h2>
        <p className="mt-4 max-w-4xl text-base leading-7 text-muted-foreground">
          Formal partner status is about genuine sourcing, a warranty path, and a support route the buyer can use. The
          remaining catalogue is grouped by the work the office actually needs.
        </p>

        <div className="mt-8">
          <h3 className="text-xl font-semibold text-heading">Authorized & Registered Designations</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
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
          <h3 className="text-xl font-semibold text-heading">Browse the catalogue by category</h3>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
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
