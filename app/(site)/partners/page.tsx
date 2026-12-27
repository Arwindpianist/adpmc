import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import PartnerEcosystemSection from "@/components/PartnerEcosystemSection"
import { DitherPanel } from "@/components/site/site-dither"
import { SectionIntro } from "@/components/site/section-intro"
import { Button } from "@/components/ui/button"
import { getAlphabeticalPartnerIndex, partnerEcosystemPartnerCount } from "@/lib/partner-ecosystem"

const alphabeticalIndex = getAlphabeticalPartnerIndex()

export default function PartnersPage() {
  return (
    <div className="py-14 lg:py-18">
      <div className="px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="mx-auto w-full site-width">
          <DitherPanel pattern="dunes" interactive className="surface-card rounded-[2.5rem] px-6 py-8 sm:px-8 sm:py-10">
            <SectionIntro
              eyebrow="Partners and ecosystem"
              title="Authorized sourcing first, then the vendors we actually build with."
              description={`Browse ${partnerEcosystemPartnerCount} partners and platforms. Formal designations cover genuine sourcing, warranty paths, and direct support. The rest of the catalogue is grouped by the work, not by a forced single-vendor stack.`}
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

      <div className="space-y-12 px-4 sm:px-6 lg:px-10 xl:px-12">
        <div className="mx-auto w-full site-width space-y-12">
          <DitherPanel
            pattern="contour"
            id="partner-index"
            className="surface-card scroll-mt-28 rounded-[2.5rem] px-6 py-8 sm:px-8"
            aria-labelledby="complete-index-heading"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="section-kicker">Complete index</p>
                <h2 id="complete-index-heading" className="mt-2 text-2xl font-semibold tracking-[-0.03em] text-heading sm:text-3xl">
                  All {partnerEcosystemPartnerCount} partners and platforms
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
                  Alphabetical reference of every vendor, platform, and in-house product in the catalogue.
                </p>
              </div>
            </div>
            <ul className="mt-8 columns-1 gap-x-8 sm:columns-2 lg:columns-4 xl:columns-5">
              {alphabeticalIndex.map((name) => (
                <li key={name} className="mb-2 break-inside-avoid text-sm text-heading">
                  {name}
                </li>
              ))}
            </ul>
          </DitherPanel>

          <DitherPanel pattern="veil" className="surface-card rounded-[2.5rem] px-6 py-8 sm:px-8">
            <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr] lg:items-start">
              <div>
                <p className="section-kicker">How we use partnerships</p>
                <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-heading sm:text-4xl">
                  Partnerships are a delivery accelerant, not a sales script.
                </h2>
                <p className="mt-4 text-base leading-8 text-muted-foreground">
                  We use partner programs to improve sourcing, support, and architecture quality. We do not treat them as a
                  reason to over-prescribe one vendor when the work calls for a different mix.
                </p>
              </div>
              <div className="grid gap-4">
                <DitherPanel pattern="meridian" className="surface-card-soft rounded-[2rem] p-6">
                  <p className="text-sm text-muted-foreground">Procurement model</p>
                  <p className="mt-3 text-lg font-medium text-heading">Authorized where it matters, flexible where it helps.</p>
                </DitherPanel>
                <DitherPanel pattern="dunes" className="surface-card-soft rounded-[2rem] p-6">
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
