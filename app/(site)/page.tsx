import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import DeliveryCaseStudies from "@/components/DeliveryCaseStudies"
import DeliverySnapshot from "@/components/DeliverySnapshot"
import FAQ from "@/components/FAQ"
import {
  EarlierPlatformsSection,
  IndustriesSection,
  MoveStepsSection,
  OfficeStackSection,
} from "@/components/go-local/GoLocalSections"
import OfferLadder from "@/components/go-local/OfferLadder"
import SavingsCalculator from "@/components/go-local/SavingsCalculator"
import PartnerEcosystemSection from "@/components/PartnerEcosystemSection"
import { DitherPanel } from "@/components/site/site-dither"
import { Button } from "@/components/ui/button"
import { getFocus } from "@/lib/focus"
import { homeFaqItems } from "@/lib/site-seo"
import { getLatestUpdates } from "@/lib/updates"

const problemPatterns = ["glow", "aurora", "waves"] as const
const updatePatterns = ["veil", "dunes", "moonrise"] as const

export default function HomePage() {
  const focus = getFocus()
  const latest = getLatestUpdates(3)

  return (
    <>
      <section className="px-4 pb-10 pt-10 sm:px-6 lg:px-10 lg:pt-14 xl:px-12" aria-labelledby="hero-heading">
        <DitherPanel
          pattern="horizon"
          interactive
          intensity={0.55}
          className="surface-card mx-auto w-full site-width rounded-[2.5rem] px-6 py-10 sm:px-10 lg:px-12"
        >
          <p className="section-kicker">From Datacenter Back to Office</p>
          <h1 id="hero-heading" className="mt-4 max-w-5xl text-4xl font-semibold tracking-[-0.04em] text-heading sm:text-5xl lg:text-6xl">
            Private AI and IT for your office
          </h1>
          <p className="mt-5 max-w-4xl text-base leading-8 text-muted-foreground sm:text-lg">
            We help Malaysian SME owners decide which files, backups, local virtual servers, and optional private AI
            belong back in the office, and which email or specialist SaaS can stay in the cloud. Start with an audit.
            Calculator and package figures on this site are illustrative estimates.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/contact?topic=go-local">
                Book an audit
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/go-local">See Go Local</Link>
            </Button>
          </div>
        </DitherPanel>
      </section>

      <DeliverySnapshot />

      <section className="px-4 py-10 sm:px-6 lg:px-10 xl:px-12">
        <div className="mx-auto grid w-full site-width gap-4 lg:grid-cols-3">
          <DitherPanel pattern={problemPatterns[0]} className="surface-card-soft rounded-[2rem] p-6">
            <h2 className="text-xl font-semibold text-heading">SaaS and AI seats keep growing</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Seat counts and USD invoices often rise even when the office headcount does not. Some of that spend is for
              tools that should stay in the cloud. Some of it is for files, backups, and small virtual servers that could
              live on office hardware.
            </p>
          </DitherPanel>
          <DitherPanel pattern={problemPatterns[1]} className="surface-card-soft rounded-[2rem] p-6">
            <h2 className="text-xl font-semibold text-heading">Files left the building</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Shared folders, scans, and staff files often sit in personal or vendor cloud accounts. That is convenient
              until a laptop fails, a staff member leaves, or nobody can say where the only copy lives.
            </p>
          </DitherPanel>
          <DitherPanel pattern={problemPatterns[2]} className="surface-card-soft rounded-[2rem] p-6">
            <h2 className="text-xl font-semibold text-heading">PDPA needs a clear map</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Since June 2025, Malaysia’s PDPA amendments include data protection officer and breach-notification duties
              for many organisations. Local hosting can make data easier to inspect. It does not, by itself, equal
              compliance.
            </p>
          </DitherPanel>
        </div>
      </section>

      <OfficeStackSection />
      <PartnerEcosystemSection />
      <SavingsCalculator />
      <OfferLadder />
      <MoveStepsSection />
      <IndustriesSection />
      <DeliveryCaseStudies />

      <section className="px-4 py-14 sm:px-6 lg:px-10 xl:px-12">
        <div className="mx-auto w-full site-width">
          <DitherPanel pattern="sunset" className="surface-card rounded-[2.5rem] p-6 sm:p-8">
            <p className="section-kicker">Current focus · {focus.month}</p>
            <h2 className="mt-3 text-3xl font-semibold text-heading">{focus.headline}</h2>
            <p className="mt-4 max-w-4xl text-base leading-7 text-muted-foreground">{focus.summary}</p>
            <p className="mt-3 text-sm text-muted-foreground">{focus.availability}</p>
            <div className="mt-6">
              <Button asChild variant="secondary">
                <Link href={focus.ctaHref}>{focus.ctaLabel}</Link>
              </Button>
            </div>
          </DitherPanel>
          <div className="mt-6 grid gap-4 lg:grid-cols-3">
            {latest.map((post, index) => (
              <DitherPanel
                key={post.slug}
                pattern={updatePatterns[index] ?? "clouds"}
                className="surface-card-soft rounded-[2rem] p-6"
              >
                <p className="text-xs uppercase tracking-[0.16em] text-primary">
                  {post.category} · {post.status}
                </p>
                <h3 className="mt-3 text-xl font-semibold text-heading">
                  <Link href={`/updates/${post.slug}`}>{post.title}</Link>
                </h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">{post.summary}</p>
                <p className="mt-4 text-xs text-muted-foreground">{post.date}</p>
              </DitherPanel>
            ))}
          </div>
          <div className="mt-6">
            <Button asChild variant="secondary">
              <Link href="/updates">All updates</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="px-4 py-10 sm:px-6 lg:px-10 xl:px-12">
        <DitherPanel pattern="orb" className="surface-card mx-auto w-full site-width rounded-[2.5rem] p-6 sm:p-8">
          <p className="section-kicker">Founder note</p>
          <h2 className="mt-3 text-3xl font-semibold text-heading">A smaller office IT question</h2>
          <p className="mt-4 max-w-4xl text-base leading-8 text-muted-foreground">
            I am Arwin Kumar, founder of Arwindpianist Multimedia & Consulting in Petaling Jaya. The 2027 focus is
            practical: help owners see what they already pay for, what can stay in the cloud, and what an office stack
            would actually involve. We will not invent savings, client names, or a claim that a server equals PDPA
            compliance.
          </p>
        </DitherPanel>
      </section>

      <FAQ items={homeFaqItems} jsonLdPath="/#knowledge-base" heading="Office questions owners ask" id="knowledge-base" />

      <section className="px-4 pb-10 sm:px-6 lg:px-10 xl:px-12">
        <DitherPanel
          pattern="horizon"
          interactive
          className="surface-card mx-auto flex w-full site-width flex-col gap-6 rounded-[2.5rem] px-6 py-8 sm:px-8 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-4xl">
            <p className="section-kicker">Next step</p>
            <h2 className="mt-3 text-3xl font-semibold text-heading">Book an audit before you treat any figure as a quote</h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Send a brief, or book a paid discovery call. The MYR 100 call fee can be credited toward a full
              infrastructure audit.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/contact?topic=go-local">Book an audit</Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/book-call">Book a call</Link>
            </Button>
          </div>
        </DitherPanel>
      </section>

      <EarlierPlatformsSection />
    </>
  )
}
