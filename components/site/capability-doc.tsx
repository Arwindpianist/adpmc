import Link from "next/link"
import { ArrowUpRight, CheckCircle2, ExternalLink } from "lucide-react"

import FAQ from "@/components/FAQ"
import ImpactCaseStudyCard from "@/components/ImpactCaseStudyCard"
import AuditCta from "@/components/site/AuditCta"
import { CAPABILITY_DITHER, siteCardPattern } from "@/components/site/dither-patterns"
import { DitherPanel } from "@/components/site/site-dither"
import { SectionIntro } from "@/components/site/section-intro"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { CapabilityPageContent, CapabilityPath } from "@/lib/capability-pages"
import { featuredImpactCaseStudies } from "@/lib/site-seo"

const offeringsHeadings: Record<CapabilityPath, { eyebrow: string; title: string; description: string }> = {
  "/msp": {
    eyebrow: "Managed IT",
    title: "Monitoring, procurement, and day-to-day care",
    description: "Each offering is scoped, documented, and ready for procurement review.",
  },
  "/platforms": {
    eyebrow: "Business apps",
    title: "Software we build and operate for offices",
    description: "Multi-tenant apps, in-house products, and custom control planes with a live surface you can evaluate.",
  },
  "/networking": {
    eyebrow: "Networking",
    title: "Campus, branch, and site connectivity",
    description: "Switching, wireless, multi-WAN, and field IT with handover notes your operators can use.",
  },
  "/security": {
    eyebrow: "Security",
    title: "CCTV, access control, and surveillance networks",
    description: "Design, supply, and integration sized for procurement and day-to-day operator use.",
  },
  "/ai": {
    eyebrow: "Private AI",
    title: "Local models first, with cloud as an optional fallback",
    description: "Private hosting when documents should stay in-house, plus metered cloud models when they still earn their keep.",
  },
  "/creative": {
    eyebrow: "Creative technology",
    title: "Studio, audio, and production IT",
    description: "Recording rooms, networked audio, and production systems that stay reliable under session pressure.",
  },
}

const faqHeadings: Record<CapabilityPath, string> = {
  "/msp": "Questions about managed IT",
  "/platforms": "Questions about business apps",
  "/networking": "Questions about networking",
  "/security": "Questions about security",
  "/ai": "Questions about private AI",
  "/creative": "Questions about creative technology",
}

type CapabilityDocProps = {
  content: CapabilityPageContent & { title: string; description: string }
}

export default function CapabilityDocPage({ content }: CapabilityDocProps) {
  const caseStudies =
    content.caseStudyAnchors
      ?.map((id) => featuredImpactCaseStudies.find((s) => s.anchorId === id))
      .filter((s): s is (typeof featuredImpactCaseStudies)[number] => Boolean(s)) ?? []
  const offerings = offeringsHeadings[content.path]

  return (
    <>
      <div className="page-pad section-space">
        <div className="mx-auto w-full site-width space-y-12">
          <DitherPanel
            pattern={CAPABILITY_DITHER[content.path] ?? "contour"}
            interactive
            className="surface-card px-5 py-8 md:px-6"
          >
            <SectionIntro
              headingLevel="h1"
              eyebrow={content.eyebrow}
              title={content.title}
              description={content.heroIntro}
            />
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/contact?topic=go-local">
                  Book an audit
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/services">All services</Link>
              </Button>
            </div>
          </DitherPanel>
          {content.path === "/ai" || content.path === "/msp" ? (
            <DitherPanel pattern={content.path === "/ai" ? "aurora" : "clouds"} className="surface-card-soft p-5 md:p-6">
              <p className="section-kicker">Go Local</p>
              <h2 className="section-title mt-3">Office-first, with cloud as an optional fallback</h2>
              <p className="lead-copy mt-3">
                {content.path === "/ai"
                  ? "Private AI can run in the office when documents should stay in-house. Metered MaaS and cloud models remain optional fallbacks beside that local deployment."
                  : "MSP care still covers monitoring, backups, and hardware. If the question is which files and backups belong back in the office, start with the Go Local guide."}
              </p>
              <div className="mt-5">
                <Button asChild variant="secondary">
                  <Link href="/go-local">Open Go Local</Link>
                </Button>
              </div>
            </DitherPanel>
          ) : null}
          <DitherPanel pattern="waves" className="surface-card px-5 py-8 md:px-6">
            <SectionIntro eyebrow={offerings.eyebrow} title={offerings.title} description={offerings.description} />
            <div className="card-grid mt-8 md:grid-cols-2 xl:grid-cols-3">
              {content.offerings.map((offering, index) => (
                <DitherPanel key={offering.title} pattern={siteCardPattern(index)} className="surface-card-soft p-5 md:p-6">
                  <h3 className="card-title">{offering.title}</h3>
                  <p className="mt-4 text-base leading-[1.6] text-muted-foreground">{offering.description}</p>
                  {offering.tags && offering.tags.length > 0 ? (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {offering.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="normal-case tracking-[0.08em]">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  ) : null}
                </DitherPanel>
              ))}
            </div>
          </DitherPanel>

          <DitherPanel pattern="contour" className="surface-card px-5 py-8 md:px-6">
            <p className="section-kicker">What you can expect</p>
            <h2 className="section-title mt-3">Outcomes after a scoped engagement</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {content.outcomes.map((item) => (
                <li key={item} className="flex items-start gap-3 text-base leading-[1.6] text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            {content.stack && content.stack.length > 0 ? (
              <div className="mt-8 flex flex-wrap gap-2 border-t border-border pt-8">
                {content.stack.map((item) => (
                  <Badge key={item} variant="secondary" className="normal-case tracking-[0.08em]">
                    {item}
                  </Badge>
                ))}
              </div>
            ) : null}
          </DitherPanel>

          {content.flagships && content.flagships.length > 0 ? (
            <section className="space-y-6">
              <SectionIntro
                eyebrow="In-house platforms"
                title="Live products you can evaluate today."
                description="Each flagship is built and operated by Arwindpianist. Open the live surface for procurement and technical review."
              />
              <div className="card-grid md:grid-cols-2 xl:grid-cols-3">
                {content.flagships.map((flagship, index) => (
                  <DitherPanel
                    key={flagship.id}
                    id={flagship.id}
                    pattern={siteCardPattern(index + 3)}
                    className="surface-card scroll-mt-24 p-5 md:p-6"
                  >
                    {flagship.legacyAnchorId ? (
                      <span id={flagship.legacyAnchorId} className="sr-only" aria-hidden />
                    ) : null}
                    <h3 className="card-title">{flagship.title}</h3>
                    <p className="mt-4 text-base leading-[1.6] text-muted-foreground">{flagship.description}</p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {flagship.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="normal-case tracking-[0.08em]">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                    <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                      <Button asChild variant="secondary" size="sm">
                        <a href={flagship.url} target="_blank" rel="noopener noreferrer">
                          Visit live product
                          <ExternalLink className="h-4 w-4" />
                        </a>
                      </Button>
                      {flagship.secondaryUrl ? (
                        <Button asChild variant="outline" size="sm">
                          <a href={flagship.secondaryUrl} target="_blank" rel="noopener noreferrer">
                            {flagship.secondaryLabel ?? "Open related link"}
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        </Button>
                      ) : null}
                      <Button asChild variant="outline" size="sm">
                        <Link href="/contact">Contact</Link>
                      </Button>
                    </div>
                  </DitherPanel>
                ))}
              </div>
            </section>
          ) : null}

          {content.deepSections && content.deepSections.length > 0 ? (
            <div className="card-grid md:grid-cols-2 xl:grid-cols-3">
              {content.deepSections.map((section, index) => (
                <DitherPanel
                  key={section.id}
                  id={section.id}
                  pattern={siteCardPattern(index + 6)}
                  className="surface-card-soft scroll-mt-24 p-5 md:p-6"
                >
                  <h2 className="card-title">{section.title}</h2>
                  <p className="mt-4 text-base leading-[1.6] text-muted-foreground">{section.body}</p>
                </DitherPanel>
              ))}
            </div>
          ) : null}

          <DitherPanel pattern="dunes" className="surface-card-soft px-5 py-8 md:px-6">
            <p className="section-kicker">Partner alignment</p>
            <h2 className="section-title mt-3">Vendors we commonly align for this work</h2>
            <p className="lead-copy mt-4">Authorized where it matters, flexible where it helps.</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {content.partners.map((partner) => (
                <Badge key={partner} variant="secondary" className="normal-case tracking-[0.08em]">
                  {partner}
                </Badge>
              ))}
            </div>
          </DitherPanel>

          <DitherPanel pattern="orbit" className="surface-card-soft px-5 py-8 md:px-6">
            <p className="section-kicker">Related services</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {content.relatedRoutes.map((route) => (
                <Button key={route.href} asChild variant="secondary" size="sm">
                  <Link href={route.href}>{route.label}</Link>
                </Button>
              ))}
            </div>
          </DitherPanel>

          {caseStudies.length > 0 ? (
            <section className="space-y-6">
              <SectionIntro
                eyebrow="Case study evidence"
                title="Quantified outcomes from deployed programs."
                description="Figures describe program design targets and operational telemetry from referenced engagements, not independently audited third-party statistics."
              />
              <div className="card-grid lg:grid-cols-2 xl:grid-cols-3">
                {caseStudies.map((study, index) => (
                  <ImpactCaseStudyCard
                    key={study.anchorId}
                    anchorId={study.anchorId}
                    title={study.title}
                    description={study.description}
                    keyResults={study.keyResults}
                    metricsContext={study.metricsContext}
                    sourceUrl={study.sourceUrl}
                    pattern={siteCardPattern(index + 2)}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      </div>

      <FAQ
        items={content.faqItems}
        jsonLdPath={`${content.path}#knowledge-base`}
        heading={faqHeadings[content.path]}
        id="knowledge-base"
      />

      <div className="page-pad pb-8">
        <DitherPanel pattern="horizon" className="surface-card-soft mx-auto w-full site-width px-5 py-8 md:px-6">
          <p className="section-kicker">Evidence and partners</p>
          <p className="lead-copy mt-4">
            Validate OEM alignment on the partners page. Review published delivery evidence on Projects.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="secondary">
              <Link href="/partners">
                Partner index
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link href="/projects" title="Case Studies in Infrastructure">
                Case studies
              </Link>
            </Button>
          </div>
        </DitherPanel>
      </div>

      <AuditCta />
    </>
  )
}
