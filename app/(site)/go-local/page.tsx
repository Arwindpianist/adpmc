import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import FAQ from "@/components/FAQ"
import { MoveStepsSection, OfficeStackSection } from "@/components/go-local/GoLocalSections"
import OfferLadder from "@/components/go-local/OfferLadder"
import SavingsCalculator from "@/components/go-local/SavingsCalculator"
import PartnerEcosystemSection from "@/components/PartnerEcosystemSection"
import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"
import { goLocalFaqItems } from "@/lib/site-seo"

export default function GoLocalPage() {
  return (
    <>
      <section className="px-4 pb-8 pt-12 sm:px-6 lg:px-10 xl:px-12">
        <DitherPanel
          pattern="horizon"
          interactive
          intensity={0.55}
          className="surface-card mx-auto w-full site-width rounded-[2.5rem] px-6 py-10 sm:px-10 lg:px-12"
        >
          <p className="section-kicker">Flagship</p>
          <h1 className="mt-4 max-w-5xl text-4xl font-semibold tracking-[-0.04em] text-heading sm:text-5xl">
            From Datacenter Back to Office
          </h1>
          <p className="mt-5 max-w-4xl text-base leading-8 text-muted-foreground sm:text-lg">
            A practical guide for Malaysian SME owners. Keep email and specialist SaaS in the cloud when they earn their
            keep. Bring shared files, backups, local virtual servers, and optional private AI back to office hardware you
            can inspect. Every calculator and package figure is an illustrative estimate until an audit.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/contact?topic=go-local">
                Book an audit
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="#calculator">Open the calculator</Link>
            </Button>
          </div>
        </DitherPanel>
      </section>
      <OfficeStackSection />
      <PartnerEcosystemSection />
      <SavingsCalculator />
      <OfferLadder />
      <MoveStepsSection />
      <FAQ items={goLocalFaqItems} jsonLdPath="/go-local#knowledge-base" heading="Office questions owners ask" id="knowledge-base" />
      <section className="px-4 pb-12 sm:px-6 lg:px-10 xl:px-12">
        <DitherPanel
          pattern="planet"
          className="surface-card mx-auto flex w-full site-width flex-col gap-6 rounded-[2.5rem] px-6 py-8 sm:px-8 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-4xl">
            <p className="section-kicker">Audit</p>
            <h2 className="mt-3 text-3xl font-semibold text-heading">Confirm the office picture before you buy hardware</h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              We look at files, backups, remote access, power, and current bills. Local hosting is not a PDPA certificate.
            </p>
          </div>
          <Button asChild>
            <Link href="/contact?topic=go-local">Book an audit</Link>
          </Button>
        </DitherPanel>
      </section>
    </>
  )
}
