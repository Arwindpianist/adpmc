import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import FAQ from "@/components/FAQ"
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
      <div className="px-4 py-14 sm:px-6 lg:px-10 xl:px-12 lg:py-18">
        <div className="mx-auto w-full site-width space-y-12">
          <DitherPanel pattern="contour" interactive className="surface-card rounded-[2.5rem] px-6 py-8 sm:px-8 sm:py-10">
            <SectionIntro
              eyebrow="Operational capabilities hub"
              title="Six dedicated lanes. One SI and MSP chain of custody."
              description="Each group has its own page with scope, stack tags, and contact paths. Use this hub to compare lanes or jump directly into the discipline that matches your brief."
            />
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/contact?topic=go-local">
                  Book an audit
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <Link
                  href="/projects"
                  title="Case Studies in Infrastructure"
                  aria-label="Case Studies in Infrastructure"
                >
                  Case studies
                </Link>
              </Button>
            </div>
          </DitherPanel>

          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {capabilityGroups.map((group, index) => (
              <DitherPanel
                key={group.href}
                pattern={servicePatterns[index] ?? "clouds"}
                className="surface-card-soft flex flex-col rounded-[2rem] p-6"
                contentClassName="flex h-full flex-col"
              >
                <h2 className="text-2xl font-semibold tracking-[-0.03em] text-heading">{group.title}</h2>
                <p className="mt-4 flex-1 text-sm leading-7 text-muted-foreground">{group.description}</p>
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

          <DitherPanel pattern="waves" className="surface-card rounded-[2.5rem] px-6 py-8 sm:px-8">
            <SectionIntro
              eyebrow="How we engage"
              title="From first brief to a documented handover."
              description="Software, networking, and security integrations follow the same chain of custody so procurement, engineering, and operations see one coordinated deployment."
            />
            <div className="mt-8 grid gap-4 lg:grid-cols-4">
              {servicesEngagementSteps.map((step, index) => (
                <DitherPanel
                  key={step.name}
                  pattern={(["glow", "aurora", "dunes", "veil"] as const)[index] ?? "clouds"}
                  className="surface-card-soft rounded-[2rem] p-5"
                >
                  <p className="text-sm text-muted-foreground">0{index + 1}</p>
                  <h3 className="mt-4 text-lg font-semibold text-heading">{step.name}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">{step.text}</p>
                </DitherPanel>
              ))}
            </div>
          </DitherPanel>
        </div>
      </div>

      <FAQ
        items={servicesFaqItems}
        jsonLdPath="/services#knowledge-base"
        heading="Knowledge base"
        id="knowledge-base"
      />

      <section className="px-4 pb-8 sm:px-6 lg:px-10 xl:px-12">
        <DitherPanel
          pattern="horizon"
          className="surface-card mx-auto flex w-full site-width flex-col gap-6 rounded-[2.5rem] px-6 py-8 sm:px-8 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-3xl">
            <p className="section-kicker">Delivery fit</p>
            <h2 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-heading sm:text-4xl">
              Select the engagement shape that matches your constraint.
            </h2>
            <p className="mt-4 text-base leading-8 text-muted-foreground">
              We scope office IT, platform delivery, MSP coverage, mixed hardware and systems programs, or field work.
              Each lane has explicit checkpoints and operational transfer criteria.
            </p>
          </div>
          <Button asChild size="lg">
            <Link href="/contact">
              Contact
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </Button>
        </DitherPanel>
      </section>
    </>
  )
}
