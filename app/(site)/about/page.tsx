import { CheckCircle2 } from "lucide-react"

import AuditCta from "@/components/site/AuditCta"
import { DitherPanel } from "@/components/site/site-dither"
import { SectionIntro } from "@/components/site/section-intro"
import { Badge } from "@/components/ui/badge"
import {
  businessActivitySummary,
  businessForm,
  businessStatus,
  companyEstablishedDisplay,
  companyHeadquartersDisplay,
  companyRegistrationDisplay,
  legalName,
} from "@/lib/site-seo"

const principles = [
  "Vendor-neutral architecture decisions with partner-backed execution when warranties and OEM coverage dominate outcomes.",
  "Disciplined handoffs between procurement, systems integration, engineering, and managed operations.",
  "Application stacks architected on Next.js, TypeScript, Supabase, and Prisma where control planes must be defensible.",
  "Operational pragmatism for grant-scale programs, distributed sites, and mission-critical uptime targets.",
] as const

const capabilityColumns = [
  {
    title: "Generative AI & platforms",
    items: [
      "Model-as-a-Service packaging and inference governance",
      "AssetLink ICT inventory integrity",
      "TicketOS procurement and contract control",
      "Next.js / Supabase / Prisma delivery surfaces",
    ],
  },
  {
    title: "Networking & systems",
    items: [
      "Multi-WAN, SD-WAN, and cellular bonding programs",
      "Ubuntu Server, Docker, and LVM operations",
      "VMware / Hyper-V hybrid migrations",
      "Lifecycle procurement under authorized programs",
    ],
  },
  {
    title: "Security & field deployment",
    items: [
      "Genetec / Axis-class VMS integration posture",
      "Fingertec-class biometric access workflows",
      "Distributed site and construction-field connectivity",
      "Hardened handover documentation for operations",
    ],
  },
] as const

export default function AboutPage() {
  return (
    <>
      <div className="page-pad section-space">
        <div className="mx-auto w-full site-width space-y-12">
          <section className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
            <DitherPanel pattern="orb" interactive className="surface-card px-5 py-8 md:px-6">
              <SectionIntro
                headingLevel="h1"
                eyebrow="About"
                title="Private AI and IT for SME offices, with the same registered entity behind the work."
                description={`${legalName} is headquartered in ${companyHeadquartersDisplay}. We help Malaysian offices with files, backups, optional private AI, and managed IT, and we still deliver specialist networking, security, and platform work. DevSweep is our open-source disk-reclaim tool.`}
              />
              <div className="mt-8 flex flex-wrap gap-3">
                <Badge className="normal-case tracking-[0.08em]">Established {companyEstablishedDisplay}</Badge>
                <Badge variant="secondary" className="normal-case tracking-[0.08em]">
                  {businessForm}
                </Badge>
                <Badge variant="secondary" className="normal-case tracking-[0.08em]">
                  Status: {businessStatus}
                </Badge>
              </div>
            </DitherPanel>
            <DitherPanel pattern="glow" className="surface-card-soft p-5 md:p-6">
              <p className="section-kicker">Company profile</p>
              <dl className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="text-sm text-muted-foreground">Registration</dt>
                  <dd className="mt-2 text-base font-medium text-heading">{companyRegistrationDisplay}</dd>
                </div>
                <div>
                  <dt className="text-sm text-muted-foreground">Headquarters</dt>
                  <dd className="mt-2 text-base font-medium text-heading">{companyHeadquartersDisplay}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm text-muted-foreground">Registered activities</dt>
                  <dd className="mt-2 text-sm leading-7 text-muted-foreground">{businessActivitySummary}</dd>
                </div>
              </dl>
            </DitherPanel>
          </section>

          <section className="card-grid md:grid-cols-2 xl:grid-cols-4">
            {principles.map((principle, index) => (
              <DitherPanel key={principle} pattern={(["waves", "contour", "dunes", "veil"] as const)[index]} className="surface-card-soft p-5 md:p-6">
                <p className="text-sm text-muted-foreground">0{index + 1}</p>
                <p className="mt-5 text-base leading-[1.6] text-foreground">{principle}</p>
              </DitherPanel>
            ))}
          </section>

          <DitherPanel pattern="ridgeline" className="surface-card px-5 py-8 md:px-6">
            <SectionIntro
              eyebrow="Capability map"
              title="Software, infrastructure, and security under one practice."
              description="We operate where architecture decisions spill into procurement, staged deployment, and long-term managed operations."
            />
            <div className="card-grid mt-8 lg:grid-cols-3">
              {capabilityColumns.map((column, index) => (
                <DitherPanel key={column.title} pattern={(["planet", "eclipse", "corona"] as const)[index]} className="surface-card-soft p-5 md:p-6">
                  <h2 className="card-title">{column.title}</h2>
                  <ul className="mt-5 space-y-3">
                    {column.items.map((item) => (
                      <li key={item} className="flex items-start gap-3 text-base leading-[1.6] text-muted-foreground">
                        <CheckCircle2 className="mt-1 h-4 w-4 text-heading" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </DitherPanel>
              ))}
            </div>
          </DitherPanel>

          <DitherPanel pattern="horizon" className="surface-card px-5 py-8 md:px-6">
            <p className="section-kicker">Founder note</p>
            <h2 className="section-title mt-3">A smaller office IT question</h2>
            <p className="lead-copy mt-4">
              I am Arwin Kumar, founder of Arwindpianist Multimedia & Consulting in Petaling Jaya. The 2027 focus is
              practical: help owners see what they already pay for, what can stay in the cloud, and what an office stack
              would actually involve. We will not invent savings, client names, or a claim that a server equals PDPA
              compliance.
            </p>
          </DitherPanel>
        </div>
      </div>
      <AuditCta />
    </>
  )
}
