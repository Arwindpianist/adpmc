import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import FAQ from "@/components/FAQ"
import AuditCta from "@/components/site/AuditCta"
import { DitherPanel } from "@/components/site/site-dither"
import { SectionIntro } from "@/components/site/section-intro"
import type { DitherPattern } from "@/components/ui/dither"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { servicesEngagementSteps, servicesFaqItems } from "@/lib/site-seo"

const servicePatterns: DitherPattern[] = ["planet", "orbit", "ridgeline", "eclipse", "corona", "moonrise"]

const capabilityGroups = [
  {
    title: "MSP & procurement",
    description:
      "Managed IT services, monitored operations, and authorized or refurbished hardware sourcing under OEM-aligned programs.",
    href: "/msp",
    stack: ["Extreme", "Aruba", "Cisco", "Huawei", "TicketOS"],
  },
  {
    title: "Business apps and platforms",
    description:
      "Multi-tenant, white-labeled B2B and B2C applications: TicketOS, CondoClean (AssetLink), MyceliumLink, QuickKlinik, DevSweep, and custom control planes on Next.js, Supabase, and Prisma.",
    href: "/platforms",
    stack: ["TicketOS", "CondoClean", "QuickKlinik", "DevSweep", "Next.js", "Supabase", "Prisma"],
  },
  {
    title: "Networking & field systems",
    description:
      "Multi-WAN and SD-WAN programs, site and construction IT, and distributed connectivity with hardened handover.",
    href: "/networking",
    stack: ["Peplink-class", "Meraki", "Ubiquiti", "5G / LTE", "Axis"],
  },
  {
    title: "Security & surveillance integration",
    description:
      "IP CCTV, VMS-class integration, access control workflows, and documentation sized for procurement and audit.",
    href: "/security",
    stack: ["Axis", "Genetec-class", "Hikvision", "Fingertec-class", "Fortinet"],
  },
  {
    title: "GenAI & Model-as-a-Service",
    description:
      "Inference governance, residency-aware deployment, and MaaS packaging when GPU fleet ownership is not the constraint.",
    href: "/ai",
    stack: ["MaaS", "GenAI", "Inference", "PostgreSQL"],
  },
  {
    title: "Creative and audio technology",
    description:
      "Music production, studio infrastructure, and Dante-class networked audio for production teams, with optional MSP bundling.",
    href: "/creative",
    stack: ["Dante", "Pro Tools", "Ableton", "Studio IT"],
  },
] as const

export default function ServicesPage() {
  return (
    <>
      <div className="page-pad section-space">
        <div className="mx-auto w-full site-width space-y-12">
          <DitherPanel pattern="contour" interactive className="surface-card px-5 py-8 md:px-6">
            <SectionIntro
              headingLevel="h1"
              eyebrow="Services"
              title="Six specialist services, one office-first practice."
              description="Each group has its own page with scope, stack tags, and contact paths. Use this page to compare services or jump into the work that matches your brief."
            />
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/contact?topic=go-local">
                  Book an audit
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/projects" title="Case Studies in Infrastructure" aria-label="Case Studies in Infrastructure">
                  Case studies
                </Link>
              </Button>
            </div>
          </DitherPanel>

          <section className="card-grid md:grid-cols-2 xl:grid-cols-3">
            {capabilityGroups.map((group, index) => (
              <DitherPanel key={group.href} pattern={servicePatterns[index] ?? "clouds"} className="surface-card-soft flex flex-col p-5 md:p-6">
                <h2 className="card-title">{group.title}</h2>
                <p className="mt-4 flex-1 text-base leading-[1.6] text-muted-foreground">{group.description}</p>
                <div className="mt-6 flex flex-wrap gap-2">
                  {group.stack.map((item) => (
                    <Badge key={item} variant="secondary" className="normal-case tracking-[0.08em]">
                      {item}
                    </Badge>
                  ))}
                </div>
                <Button asChild variant="secondary" className="mt-6 w-fit">
                  <Link href={group.href}>
                    Open dedicated page
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </Button>
              </DitherPanel>
            ))}
          </section>

          <DitherPanel pattern="waves" className="surface-card px-5 py-8 md:px-6">
            <SectionIntro
              eyebrow="How we engage"
              title="From first brief to a documented handover."
              description="Software, networking, and security integrations follow the same documented path so procurement, engineering, and operations see one coordinated deployment."
            />
            <div className="card-grid mt-8 lg:grid-cols-4">
              {servicesEngagementSteps.map((step, index) => (
                <DitherPanel key={step.name} pattern={(["glow", "aurora", "dunes", "veil"] as const)[index] ?? "clouds"} className="surface-card-soft p-5">
                  <p className="text-sm text-muted-foreground">0{index + 1}</p>
                  <h3 className="card-title mt-4">{step.name}</h3>
                  <p className="mt-3 text-base leading-[1.6] text-muted-foreground">{step.text}</p>
                </DitherPanel>
              ))}
            </div>
          </DitherPanel>
        </div>
      </div>

      <FAQ items={servicesFaqItems} jsonLdPath="/services#knowledge-base" heading="Questions about our services" id="knowledge-base" />

      <AuditCta />
    </>
  )
}
