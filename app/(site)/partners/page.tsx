import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import PartnerEcosystemSection from "@/components/PartnerEcosystemSection"
import PartnerIndex from "@/components/PartnerIndex"
import { DitherPanel } from "@/components/site/site-dither"
import { SectionIntro } from "@/components/site/section-intro"
import { Button } from "@/components/ui/button"
import { getAlphabeticalPartnerIndex, partnerCatalogueCountLabel } from "@/lib/partner-ecosystem"

const alphabeticalIndex = getAlphabeticalPartnerIndex()
const countLabel = partnerCatalogueCountLabel()

export default function PartnersPage() {
  return (
    <div className="py-8 lg:py-10">
      <div className="page-pad">
        <div className="mx-auto w-full site-width">
          <DitherPanel pattern="dunes" interactive className="surface-card px-5 py-8 md:px-6">
            <SectionIntro
              headingLevel="h1"
              eyebrow="Partners and ecosystem"
              title="Authorized sourcing first, then the vendors we actually build with."
              description={`Browse ${countLabel}. Formal designations cover genuine sourcing, warranty paths, and direct support. The rest of the catalogue is grouped by the work, not by a forced single-vendor stack.`}
            />
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Button asChild>
                <Link href="/contact">
                  Ask about vendor fit
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/go-local">See Go Local</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="#partner-index">Jump to full index</Link>
              </Button>
            </div>
          </DitherPanel>
        </div>
      </div>

      <PartnerEcosystemSection showIndexLink={false} />

      <div className="page-pad space-y-12">
        <div className="mx-auto w-full site-width space-y-12">
          <DitherPanel id="partner-index" pattern="contour" className="surface-card scroll-mt-28 px-5 py-8 md:px-6" aria-labelledby="complete-index-heading">
            <p className="section-kicker">Complete index</p>
            <h2 id="complete-index-heading" className="section-title mt-2">
              {countLabel}
            </h2>
            <p className="lead-copy mt-3">
              Alphabetical reference of every vendor, platform, and in-house product in the catalogue.
            </p>
            <div className="mt-8">
              <PartnerIndex names={alphabeticalIndex} />
            </div>
          </DitherPanel>

          <DitherPanel pattern="veil" className="surface-card px-5 py-8 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr] lg:items-start">
              <div>
                <p className="section-kicker">How we use partnerships</p>
                <h2 className="section-title mt-4">Partnerships are a delivery accelerant, not a sales script.</h2>
                <p className="lead-copy mt-4">
                  We use partner programs to improve sourcing, support, and architecture quality. We do not treat them as a
                  reason to over-prescribe one vendor when the work calls for a different mix.
                </p>
              </div>
              <div className="grid gap-4">
                <DitherPanel pattern="meridian" className="surface-card-soft p-5 md:p-6">
                  <p className="text-sm text-muted-foreground">Procurement model</p>
                  <p className="mt-3 text-lg font-medium text-heading">Authorized where it matters, flexible where it helps.</p>
                </DitherPanel>
                <DitherPanel pattern="dunes" className="surface-card-soft p-5 md:p-6">
                  <p className="text-sm text-muted-foreground">Delivery model</p>
                  <p className="mt-3 text-lg font-medium text-heading">
                    Software, systems, and support aligned under one execution path.
                  </p>
                </DitherPanel>
              </div>
            </div>
          </DitherPanel>
        </div>
      </div>
    </div>
  )
}
