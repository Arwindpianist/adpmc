import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import FAQ from "@/components/FAQ"
import { IndustriesSection, MoveStepsSection, OfficeStackSection } from "@/components/go-local/GoLocalSections"
import OfferLadder from "@/components/go-local/OfferLadder"
import SavingsCalculator from "@/components/go-local/SavingsCalculator"
import PartnerEcosystemSection from "@/components/PartnerEcosystemSection"
import AuditCta from "@/components/site/AuditCta"
import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"
import { goLocalFaqItems } from "@/lib/site-seo"

const jumpLinks = [
  { href: "#stack", label: "Stack" },
  { href: "#calculator", label: "Calculator" },
  { href: "#packages", label: "Packages" },
  { href: "#faq", label: "FAQ" },
] as const

export default function GoLocalPage() {
  return (
    <>
      <section className="page-pad pb-8 pt-12">
        <DitherPanel
          pattern="horizon"
          interactive
          intensity={0.55}
          className="surface-card mx-auto w-full site-width px-5 py-8 md:px-6"
        >
          <p className="section-kicker">Flagship</p>
          <h1 className="page-title mt-4 max-w-[20ch]">From Datacenter Back to Office</h1>
          <p className="lead-copy mt-5">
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
          <nav className="mt-8 flex flex-wrap gap-2" aria-label="Go Local sections">
            {jumpLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-4 text-sm font-medium text-heading"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </DitherPanel>
      </section>
      <OfficeStackSection />
      <PartnerEcosystemSection />
      <SavingsCalculator />
      <OfferLadder />
      <MoveStepsSection />
      <IndustriesSection />
      <FAQ items={goLocalFaqItems} jsonLdPath="/go-local#faq" heading="Office questions owners ask" id="faq" />
      <AuditCta
        pattern="planet"
        interactive={false}
        title="Confirm the office picture before you buy hardware"
        body="We look at files, backups, remote access, power, and current bills. Local hosting is not a PDPA certificate."
      />
    </>
  )
}
