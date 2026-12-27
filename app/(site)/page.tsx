import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import DeliveryCaseStudies from "@/components/DeliveryCaseStudies"
import DeliverySnapshot from "@/components/DeliverySnapshot"
import { IndustriesSection } from "@/components/go-local/GoLocalSections"
import FourPillarDiagram from "@/components/site/FourPillarDiagram"
import AuditCta from "@/components/site/AuditCta"
import { siteCardPattern } from "@/components/site/dither-patterns"
import { DitherPanel } from "@/components/site/site-dither"
import type { DitherPattern } from "@/components/ui/dither"
import { Button } from "@/components/ui/button"
import { formatDisplayDate } from "@/lib/format"
import { getFocus } from "@/lib/focus"
import { officeStackLayers } from "@/lib/go-local-content"
import { authorizedPartnerCards } from "@/lib/partner-ecosystem"
import { getLatestUpdates } from "@/lib/updates"

export default async function HomePage() {
  const focus = getFocus()
  const latest = await getLatestUpdates(3)
  const problemPatterns = ["glow", "aurora", "waves"] as const
  const stackPatterns: DitherPattern[] = ["contour", "clouds", "meridian", "ridgeline"]
  const updatePatterns = ["veil", "dunes", "moonrise"] as const

  return (
    <>
      <section className="page-pad pb-10 pt-10 lg:pt-14" aria-labelledby="hero-heading">
        <DitherPanel
          pattern="horizon"
          interactive
          intensity={0.55}
          className="surface-card mx-auto grid w-full site-width gap-8 px-5 py-8 md:px-6 lg:grid-cols-12 lg:items-center lg:gap-6"
        >
          <div className="lg:col-span-7">
            <p className="section-kicker">From Datacenter Back to Office</p>
            <h1 id="hero-heading" className="page-title mt-4 max-w-[18ch]">
              Private AI and IT for your office
            </h1>
            <p className="lead-copy mt-5">
              We help Malaysian SME owners decide which files, backups, local virtual servers, and optional private AI
              belong back in the office, and which email or specialist SaaS can stay in the cloud.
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
          </div>
          <div className="lg:col-span-5">
            <FourPillarDiagram />
          </div>
        </DitherPanel>
      </section>

      <DeliverySnapshot />

      <section className="page-pad section-space">
        <div className="card-grid mx-auto w-full site-width lg:grid-cols-3">
          <DitherPanel pattern={problemPatterns[0]} className="surface-card-soft p-5 md:p-6">
            <h2 className="card-title">SaaS and AI seats keep growing</h2>
            <p className="mt-3 text-base leading-[1.6] text-muted-foreground">
              Seat counts and USD invoices often rise even when the office headcount does not. Some of that spend is for
              tools that should stay in the cloud. Some of it is for files, backups, and small virtual servers that could
              live on office hardware.
            </p>
          </DitherPanel>
          <DitherPanel pattern={problemPatterns[1]} className="surface-card-soft p-5 md:p-6">
            <h2 className="card-title">Files left the building</h2>
            <p className="mt-3 text-base leading-[1.6] text-muted-foreground">
              Shared folders, scans, and staff files often sit in personal or vendor cloud accounts. That is convenient
              until a laptop fails, a staff member leaves, or nobody can say where the only copy lives.
            </p>
          </DitherPanel>
          <DitherPanel pattern={problemPatterns[2]} className="surface-card-soft p-5 md:p-6">
            <h2 className="card-title">PDPA needs a clear map</h2>
            <p className="mt-3 text-base leading-[1.6] text-muted-foreground">
              Since June 2025, Malaysia’s PDPA amendments include data protection officer and breach-notification duties
              for many organisations. Local hosting can make data easier to inspect. It does not, by itself, equal
              compliance.
            </p>
          </DitherPanel>
        </div>
      </section>

      <section className="page-pad section-space">
        <div className="mx-auto w-full site-width">
          <p className="section-kicker">One office stack</p>
          <h2 className="section-title mt-3">Four pillars you can inspect in the office</h2>
          <p className="lead-copy mt-4">
            The full stack notes, bills replaced, and hardware lists live on Go Local. Start here for the shape of the
            work.
          </p>
          <div className="card-grid mt-8 grid-cols-2 xl:grid-cols-4">
            {officeStackLayers.map((layer, index) => (
              <Link key={layer.id} href={`/go-local#stack-${layer.id}`} className="block">
                <DitherPanel pattern={stackPatterns[index] ?? "clouds"} className="surface-card-soft h-full p-4 md:p-6">
                  <h3 className="card-title">{layer.title}</h3>
                  <p className="mt-3 hidden text-base leading-[1.6] text-muted-foreground md:block">{layer.summary}</p>
                </DitherPanel>
              </Link>
            ))}
          </div>
          <div className="mt-6">
            <Button asChild variant="secondary">
              <Link href="/go-local#stack">See the office stack</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="page-pad section-space">
        <div className="mx-auto w-full site-width">
          <p className="section-kicker">Partners</p>
          <h2 className="section-title mt-3">Authorized programs and the vendors we build with</h2>
          <p className="lead-copy mt-4">
            Formal designations cover genuine sourcing. The full catalogue lives on the partners page.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
            {authorizedPartnerCards.map((card, index) => (
              <Link key={card.id} href="/partners" className="block">
                <DitherPanel pattern={siteCardPattern(index)} className="surface-card-soft h-full p-4 md:p-5">
                  <p className="text-[13px] font-medium uppercase tracking-[0.12em] text-primary">{card.designation}</p>
                  <p className="mt-2 text-sm font-semibold text-heading">{card.name}</p>
                </DitherPanel>
              </Link>
            ))}
          </div>
          <div className="mt-6">
            <Button asChild variant="secondary">
              <Link href="/partners">Open the partner index</Link>
            </Button>
          </div>
        </div>
      </section>

      <DeliveryCaseStudies
        featuredOnly
        heading="Three recent delivery stories"
        intro="Client names stay withheld. Open Projects for the challenge, what we built, and the business impact."
      />

      <IndustriesSection compact />

      <section className="page-pad section-space">
        <div className="mx-auto w-full site-width">
          <DitherPanel pattern="sunset" className="surface-card p-5 md:p-6">
            <p className="section-kicker">Current focus · {focus.month}</p>
            <h2 className="section-title mt-3">{focus.headline}</h2>
            <p className="lead-copy mt-4">{focus.summary}</p>
            <p className="mt-3 text-sm text-muted-foreground">{focus.availability}</p>
            <div className="mt-6">
              <Button asChild variant="secondary">
                <Link href={focus.ctaHref}>{focus.ctaLabel}</Link>
              </Button>
            </div>
          </DitherPanel>
          <div className="card-grid mt-6 lg:grid-cols-3">
            {latest.map((post, index) => (
              <DitherPanel key={post.slug} pattern={updatePatterns[index] ?? "clouds"} className="surface-card-soft p-5">
                <p className="text-[13px] uppercase tracking-[0.16em] text-primary">
                  {post.category === "focus" ? "Focus" : post.category === "notes" ? "Notes" : "Offerings"}
                </p>
                <h3 className="card-title mt-3">
                  <Link href={`/updates/${post.slug}`} className="inline-flex min-h-11 items-center">
                    {post.title}
                  </Link>
                </h3>
                <p className="mt-3 hidden text-sm leading-6 text-muted-foreground md:block">{post.summary}</p>
                <p className="mt-3 text-[13px] text-muted-foreground">{formatDisplayDate(post.sortDate)}</p>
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

      <section className="page-pad py-8">
        <DitherPanel pattern="orb" className="surface-card mx-auto flex w-full site-width flex-col gap-4 px-5 py-6 md:flex-row md:items-center md:justify-between md:px-6">
          <div>
            <p className="section-kicker">FAQ</p>
            <h2 className="section-title mt-2">Office questions owners ask</h2>
            <p className="lead-copy mt-2">Hardware failure, backups, remote access, power cuts, PDPA, and estimate limits.</p>
          </div>
          <Button asChild variant="secondary">
            <Link href="/go-local#faq">Read the FAQ</Link>
          </Button>
        </DitherPanel>
      </section>

      <AuditCta />
    </>
  )
}
