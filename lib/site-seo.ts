import type { Metadata } from "next"

/** Canonical site origin (apex). Keep sitemap + metadata + JSON-LD aligned. */
export const siteUrl = "https://arwindpianist.com"
export const siteName = "Arwindpianist Multimedia & Consulting"
/** SSM / business registration number (Malaysia). */
export const companyRegistrationNumber = "JR0170970-M"
export const companyRegistrationDisplay = `202403315055 (${companyRegistrationNumber})`
export const legalName = `Arwindpianist Multimedia & Consulting (${companyRegistrationDisplay})`
export const businessForm = "Pemilikan Tunggal (Sole Proprietorship)"
export const businessStatus = "Aktif"
export const companyEmail = "hello@arwindpianist.com"
export const companyTelephoneDisplay = "+60 11-1481 5030"
export const companyTelephoneE164 = "+601114815030"

/**
 * Editorial / content revision (ISO-8601). Bump when indexable copy or entity facts change.
 * Wired into Open Graph, Article JSON-LD, and llms.txt.
 */
export const siteContentRevision = "2026-12-27"

/** Public profiles for Schema.org `sameAs` (E-E-A-T). */
export const companyLinkedInUrl =
  "https://www.linkedin.com/company/arwindpianist-multimedia-consulting/"
export const organizationGitHubUrl = "https://github.com/Arwindpianist"
export const founderTwitterUrl = "https://twitter.com/arwindpianist"

/** Stable @id targets for JSON-LD @graph linking. */
export const schemaIds = {
  organization: `${siteUrl}/#organization`,
  website: `${siteUrl}/#website`,
  localBusiness: `${siteUrl}/#localBusiness`,
  person: `${siteUrl}/#person`,
} as const

/** Human-readable establishment date for About, FAQs, and LLM context. */
export const companyEstablishedDisplay = "29 November 2024"
/** Primary operating location (public-facing). */
export const companyHeadquartersDisplay = "Petaling Jaya, Malaysia"
/**
 * ISO-8601 date for schema.org `foundingDate`.
 * Keep in sync with `companyEstablishedDisplay`.
 */
export const companyFoundingDate = "2024-11-29"
export const businessActivitySummary =
  "Software development, ICT consultancy, IT R&D, computer training, web portal and website design, digital advertising, online multimedia and technology retail, and related professional services. Delivery now centres on private AI and office IT for Malaysian SMEs, alongside managed services, authorized OEM procurement, field and construction IT, creative and audio technology where scoped, and custom software including TicketOS."
export const defaultTitle =
  "Arwindpianist | Private AI and IT for your office - Petaling Jaya, Malaysia"
export const defaultDescription =
  "Petaling Jaya team helping Malaysian SMEs bring files, backups, and optional private AI back to the office, while email and specialist SaaS can stay in the cloud. Book an audit for an illustrative plan. Calculator and package figures are estimates, not quotes."
export const defaultKeywords = [
  "private AI office Malaysia",
  "SME IT Petaling Jaya",
  "office NAS backup",
  "go local office IT",
  "Klang Valley MSP",
  "PDPA office files",
  "local file storage SME",
  "TicketOS",
  "CondoClean",
  "QuickKlinik",
  "MyceliumLink",
  "DevSweep",
  "systems integrator Malaysia",
  "MSP Petaling Jaya",
]

const defaultOgImage = {
  url: "/images/og.jpg",
  width: 1200,
  height: 630,
  alt: "Arwindpianist — private AI and IT for Malaysian SME offices in Petaling Jaya",
  type: "image/jpeg",
}

/** Indexable public routes use this; `/payment-success` overrides with noindex. */
export const publicIndexRobots: Metadata["robots"] = { index: true, follow: true }

type RouteSeo = {
  /** Absolute canonical URL for this route (must match sitemap paths). */
  canonical: string
  title: string
  description: string
  keywords: string[]
  /** ISO-8601; used for `dateModified`, OG `modifiedTime`, llms.txt freshness lines. */
  lastUpdated: string
  /** ISO-8601 original publish date for Article / OG when `openGraph.type` is `article`. */
  datePublished?: string
  openGraphTitle?: string
  openGraphDescription?: string
  twitterTitle?: string
  twitterDescription?: string
  robots?: Metadata["robots"]
  ogImage?: { url: string; width: number; height: number; alt: string; type: string }
}

export const routeSeo: Record<string, RouteSeo> = {
  "/": {
    canonical: siteUrl,
    title: defaultTitle,
    description: defaultDescription,
    keywords: defaultKeywords,
    lastUpdated: "2026-12-27",
    datePublished: companyFoundingDate,
    openGraphTitle: siteName,
    openGraphDescription: defaultDescription,
    twitterTitle: defaultTitle,
    twitterDescription: defaultDescription,
    robots: publicIndexRobots,
  },
  "/go-local": {
    canonical: `${siteUrl}/go-local`,
    title: "Go Local - From Datacenter Back to Office",
    description:
      "Flagship guide for Malaysian SMEs: what belongs in the office, what can stay in the cloud, an illustrative savings calculator, and package starting ranges. Book an audit before treating any figure as a quote.",
    keywords: ["go local", "office IT", "private AI", "SME backup", "Petaling Jaya"],
    lastUpdated: "2026-12-27",
    datePublished: "2026-12-27",
    openGraphTitle: "Go Local - From Datacenter Back to Office",
    openGraphDescription: "Office storage, backup, optional private AI, and an illustrative 3-year comparison for SMEs.",
    twitterTitle: "Go Local - From Datacenter Back to Office",
    twitterDescription: "Bring suitable office workloads back from rented cloud seats. Figures are estimates.",
    robots: publicIndexRobots,
  },
  "/updates": {
    canonical: `${siteUrl}/updates`,
    title: "Focus & Updates",
    description:
      "Current monthly focus and published notes from Arwindpianist: office IT, private AI, and practical SME guidance. RSS is available at /updates/rss.xml.",
    keywords: ["updates", "focus", "office IT notes", "SME guidance"],
    lastUpdated: "2026-12-27",
    datePublished: "2026-12-27",
    openGraphTitle: "Focus & Updates - Arwindpianist",
    openGraphDescription: "Monthly focus and published notes for Malaysian SME offices.",
    twitterTitle: "Focus & Updates",
    twitterDescription: "Monthly focus and published notes for Malaysian SME offices.",
    robots: publicIndexRobots,
  },
  "/newsletter": {
    canonical: `${siteUrl}/newsletter`,
    title: "Go Local newsletter",
    description:
      "Join the Go Local newsletter from Arwindpianist: practical notes on bringing servers, storage and AI back to the office. About 1–2 emails a month.",
    keywords: ["Go Local newsletter", "office IT newsletter", "private AI", "SME IT Malaysia"],
    lastUpdated: "2026-12-28",
    openGraphTitle: "Join the Go Local newsletter",
    openGraphDescription: "Practical notes on office servers, storage and AI: costs, hardware and what actually works. 1–2 emails a month.",
    twitterTitle: "Join the Go Local newsletter",
    twitterDescription: "Practical notes on office servers, storage and AI: costs, hardware and what actually works. 1–2 emails a month.",
    ogImage: {
      url: `${siteUrl}/og/newsletter.png`,
      width: 1200,
      height: 630,
      alt: "Join the Go Local newsletter from Arwindpianist",
      type: "image/png",
    },
    robots: publicIndexRobots,
  },
  "/privacy": {
    canonical: `${siteUrl}/privacy`,
    title: "Privacy",
    description:
      "How Arwindpianist Multimedia & Consulting handles enquiry forms, consultation bookings and payments, analytics, client infrastructure confidentiality, and Malaysia PDPA rights.",
    keywords: ["privacy", "PDPA", "personal data", "Malaysia"],
    lastUpdated: "2027-01-06",
    datePublished: "2027-01-06",
    openGraphTitle: "Privacy - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "Privacy notice for enquiries, bookings, payments, analytics, and PDPA rights.",
    twitterTitle: "Privacy",
    twitterDescription: "Privacy notice for enquiries, bookings, payments, analytics, and PDPA rights.",
    robots: publicIndexRobots,
  },
  "/about": {
    canonical: `${siteUrl}/about`,
    title: "About - Entity, office IT, and registration",
    description: `Arwindpianist Multimedia & Consulting, established ${companyEstablishedDisplay} and headquartered in ${companyHeadquartersDisplay}. Private AI and IT for SME offices, with registration details, DevSweep, and the wider delivery stack.`,
    keywords: ["about", "Petaling Jaya", "SME IT", "private AI", "DevSweep"],
    openGraphTitle: "About - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "Entity facts, registration, and how we help SME offices with private AI and IT.",
    twitterTitle: "About - Arwindpianist Multimedia & Consulting",
    twitterDescription: "Entity facts, registration, and office IT posture.",
    lastUpdated: "2027-01-05",
    datePublished: companyFoundingDate,
    robots: publicIndexRobots,
  },
  "/services": {
    canonical: `${siteUrl}/services`,
    title: "Services for offices and specialist programmes",
    description:
      "Office IT, managed support, networking, security, private AI, platforms, and creative technology. Specialist lanes remain available beside the Go Local office focus.",
    keywords: ["services", "office IT", "MSP", "private AI", "networking", "TicketOS"],
    openGraphTitle: "Services - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "Office IT and specialist lanes: MSP, platforms, networking, security, AI, and creative technology.",
    twitterTitle: "Services",
    twitterDescription: "Office IT and specialist lanes for Malaysian organisations.",
    lastUpdated: "2027-01-04",
    datePublished: companyFoundingDate,
    robots: publicIndexRobots,
  },
  "/msp": {
    canonical: `${siteUrl}/msp`,
    title: "MSP & procurement",
    description:
      "Managed IT and hardware sourcing for offices that want monitored backups, lifecycle planning, and a person to call. Cloud MaaS remains optional beside local office setups.",
    keywords: ["MSP Malaysia", "managed IT services", "IT hardware procurement", "office care"],
    openGraphTitle: "MSP & procurement - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "Managed services and hardware procurement for SME offices and larger sites.",
    twitterTitle: "MSP & procurement",
    twitterDescription: "Managed IT and hardware procurement for Malaysian offices.",
    lastUpdated: "2027-01-03",
    datePublished: companyFoundingDate,
    robots: publicIndexRobots,
  },
  "/platforms": {
    canonical: `${siteUrl}/platforms`,
    title: "Business apps and platforms",
    description:
      "TicketOS, CondoClean (AssetLink), MyceliumLink, QuickKlinik, and DevSweep, plus custom Next.js applications on Supabase and Prisma when an office needs its own workflow tool.",
    keywords: ["TicketOS", "CondoClean", "AssetLink", "QuickKlinik", "DevSweep", "business apps"],
    openGraphTitle: "Business apps - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "TicketOS, CondoClean, QuickKlinik, MyceliumLink, DevSweep, and custom office apps.",
    twitterTitle: "Business apps",
    twitterDescription: "In-house platforms for tickets, facilities, clinics, and office workflows.",
    lastUpdated: "2027-01-02",
    datePublished: companyFoundingDate,
    robots: publicIndexRobots,
  },
  "/networking": {
    canonical: `${siteUrl}/networking`,
    title: "Networking & field systems",
    description:
      "Office and field networking: multi-WAN, SD-WAN, site connectivity, and handover for organisations that need more than a single fibre line.",
    keywords: ["SD-WAN", "multi-WAN", "office networking", "site connectivity"],
    openGraphTitle: "Networking & field systems - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "Office and field networking with documented handover.",
    twitterTitle: "Networking & field systems",
    twitterDescription: "Office WAN, field IT, and distributed site connectivity.",
    lastUpdated: "2026-12-30",
    datePublished: companyFoundingDate,
    robots: publicIndexRobots,
  },
  "/security": {
    canonical: `${siteUrl}/security`,
    title: "Security & surveillance integration",
    description:
      "IP CCTV, access control, and surveillance networking for offices and sites, with documentation suitable for procurement review.",
    keywords: ["CCTV integration", "IP surveillance", "access control", "office security"],
    openGraphTitle: "Security & surveillance integration - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "Surveillance and access-control integration for offices and sites.",
    twitterTitle: "Security & surveillance integration",
    twitterDescription: "CCTV and access-control integration for Malaysian sites.",
    lastUpdated: "2026-12-29",
    datePublished: companyFoundingDate,
    robots: publicIndexRobots,
  },
  "/ai": {
    canonical: `${siteUrl}/ai`,
    title: "Private AI and optional cloud models",
    description:
      "Private AI in the office when documents should stay in-house, with metered cloud models and MaaS kept as optional fallbacks. Local hosting is not a PDPA certificate.",
    keywords: ["private AI", "office AI", "MaaS", "LLM deployment", "PDPA"],
    openGraphTitle: "Private AI - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "Local office AI with optional cloud model fallbacks.",
    twitterTitle: "Private AI and optional cloud models",
    twitterDescription: "Office AI deployment with optional metered cloud models.",
    lastUpdated: "2027-01-07",
    datePublished: companyFoundingDate,
    robots: publicIndexRobots,
  },
  "/creative": {
    canonical: `${siteUrl}/creative`,
    title: "Creative and audio technology",
    description:
      "Music production, studio technology, and creative infrastructure for production teams, bundled with office IT care when needed.",
    keywords: ["music production Malaysia", "studio technology", "Dante audio", "creative technology"],
    openGraphTitle: "Creative and audio technology - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "Studio and production technology with engineering discipline.",
    twitterTitle: "Creative and audio technology",
    twitterDescription: "Production, studio systems, and creative technology consulting.",
    lastUpdated: "2026-12-27",
    datePublished: companyFoundingDate,
    robots: publicIndexRobots,
  },
  "/partners": {
    canonical: `${siteUrl}/partners`,
    title: "Partners and vendor ecosystem",
    description:
      "Authorized vendor programs and a 68-partner catalogue for office IT: Extreme Networks, Aruba, Huawei, IBM registered partner, Claude authorized reseller, Xero, and allied tooling.",
    keywords: ["partners", "authorized partners", "Extreme Networks", "Aruba", "Huawei", "Claude"],
    openGraphTitle: "Partners and vendor ecosystem - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "Authorized partnerships for office IT and specialist delivery.",
    twitterTitle: "Partners and vendor ecosystem",
    twitterDescription: "Authorized partnerships for infrastructure and software delivery.",
    lastUpdated: "2026-12-27",
    robots: publicIndexRobots,
  },
  "/projects": {
    canonical: `${siteUrl}/projects`,
    title: "Projects and published work",
    description:
      "2026 delivery case studies and verified metrics: training portals, resilience simulation, virtualization labs, DevSweep, messaging, LiDAR processing, and fleet telemetry. Clients are described by business nature only.",
    keywords: ["projects", "case studies", "DevSweep", "LiDAR", "office IT", "2026 delivery"],
    openGraphTitle: "Projects - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "2026 delivery case studies and verified infrastructure metrics.",
    twitterTitle: "Projects",
    twitterDescription: "2026 delivery case studies and verified infrastructure metrics.",
    lastUpdated: "2026-12-27",
    robots: publicIndexRobots,
  },
  "/contact": {
    canonical: `${siteUrl}/contact`,
    title: "Contact - Book an audit",
    description:
      "Contact Arwindpianist in Petaling Jaya to book an office audit, ask about Go Local, or discuss managed IT, networking, security, private AI, or business apps.",
    keywords: ["contact", "book an audit", "office IT", "Petaling Jaya"],
    openGraphTitle: "Contact - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "Book an audit or send a brief about office IT, private AI, or specialist lanes.",
    twitterTitle: "Contact",
    twitterDescription: "Book an audit or send a brief to the Petaling Jaya team.",
    lastUpdated: "2027-01-08",
    robots: publicIndexRobots,
  },
  "/payment-success": {
    canonical: `${siteUrl}/payment-success`,
    title: "Payment Verification",
    description: "Payment verification status page for repository access unlock and project portal activation.",
    keywords: ["payment verification", "checkout success", "repository access"],
    openGraphTitle: "Payment Verification - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "Secure payment verification and access activation status.",
    twitterTitle: "Payment Verification",
    twitterDescription: "Secure payment verification and access activation status.",
    lastUpdated: "2026-12-08",
    robots: {
      index: false,
      follow: true,
    },
  },
  "/book-call": {
    canonical: `${siteUrl}/book-call`,
    title: "Book a consultation call",
    description:
      "Schedule a paid 30-minute consultation. The MYR 100 fee can be credited toward a full infrastructure audit. Pay via Razorpay Curlec.",
    keywords: ["book consultation", "schedule call", "office audit", "Petaling Jaya"],
    openGraphTitle: "Book a consultation call - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "Reserve a paid 30-minute discovery call. Fee may be credited toward a full audit.",
    twitterTitle: "Book a consultation call",
    twitterDescription: "Reserve a paid 30-minute discovery call with live calendar availability.",
    lastUpdated: "2027-01-06",
    robots: publicIndexRobots,
  },
  "/book-call/success": {
    canonical: `${siteUrl}/book-call/success`,
    title: "Call Booking Status",
    description: "Payment and booking confirmation status page for the 30-minute paid consultation call.",
    keywords: ["call booking", "consultation booking", "payment confirmation"],
    openGraphTitle: "Call Booking Status - Arwindpianist Multimedia & Consulting",
    openGraphDescription: "Secure booking confirmation for paid consultation calls.",
    twitterTitle: "Call Booking Status",
    twitterDescription: "Secure booking confirmation for paid consultation calls.",
    lastUpdated: "2026-12-08",
    robots: {
      index: false,
      follow: true,
    },
  },
}

export type RouteSeoPath = keyof typeof routeSeo

export type BreadcrumbPageKey = "about" | "services" | "projects" | "contact" | "partners" | "privacy" | "go-local" | "updates"

const breadcrumbMeta: Record<BreadcrumbPageKey, { path: string; label: string }> = {
  about: { path: "/about", label: "About" },
  services: { path: "/services", label: "Services" },
  projects: { path: "/projects", label: "Projects" },
  contact: { path: "/contact", label: "Contact" },
  partners: { path: "/partners", label: "Partners" },
  privacy: { path: "/privacy", label: "Privacy" },
  "go-local": { path: "/go-local", label: "Go Local" },
  updates: { path: "/updates", label: "Focus & Updates" },
}

/** Schema.org BreadcrumbList from an ordered trail (Home is typically first). */
export function getBreadcrumbTrailJsonLd(trail: readonly { name: string; path: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((seg, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: seg.name,
      item: seg.path === "/" ? siteUrl : `${siteUrl}${seg.path}`,
    })),
  }
}

/** @deprecated Use getBreadcrumbTrailJsonLd; kept for call sites that still pass BreadcrumbPageKey. */
export function getBreadcrumbJsonLd(page: BreadcrumbPageKey): Record<string, unknown> {
  return getBreadcrumbTrailJsonLd([
    { name: "Home", path: "/" },
    { name: breadcrumbMeta[page].label, path: breadcrumbMeta[page].path },
  ])
}

/** Three-level trail: Home, operational hub, dedicated capability page. */
export function getCapabilityBreadcrumbTrail(pagePath: string, pageLabel: string): { name: string; path: string }[] {
  return [
    { name: "Home", path: "/" },
    { name: breadcrumbMeta.services.label, path: breadcrumbMeta.services.path },
    { name: pageLabel, path: pagePath },
  ]
}

export type FeaturedImpactCaseStudy = {
  anchorId: string
  title: string
  description: string
  readonly keyResults: readonly string[]
  /** Human-readable caveat so LLMs do not treat metrics as third-party audited facts. */
  metricsContext: string
  /** Page anchor or internal reference for verification context. */
  sourceUrl: string
}

/** Delivery stories for LLM-readable case study depth (mirrored on /projects and in llms.txt). */
export const featuredImpactCaseStudies: readonly FeaturedImpactCaseStudy[] = [
  {
    anchorId: "case-training-portal",
    title: "Malaysian Corporate Training & Consulting Portal",
    description:
      "Full-stack course catalog, regional and international pricing, partner referral portals, dual-gateway checkout, and TOTP-hardened admin access.",
    keyResults: [],
    metricsContext:
      "Outcomes are described qualitatively from a 2026 delivery engagement. No independently audited conversion or revenue figures are published.",
    sourceUrl: `${siteUrl}/projects#case-training-portal`,
  },
  {
    anchorId: "case-resilience-simulator",
    title: "Enterprise Cyber-Resilience & Operations Simulator",
    description:
      "Interactive multi-day crisis simulation for EU DORA and operational-resilience training cohorts.",
    keyResults: [],
    metricsContext:
      "Outcomes are described qualitatively from a 2026 delivery engagement. No independently audited training-effectiveness figures are published.",
    sourceUrl: `${siteUrl}/projects#case-resilience-simulator`,
  },
  {
    anchorId: "case-virtualization-analytics",
    title: "Enterprise Virtualization & Data Analytics Training Suites",
    description:
      "Hands-on engineering environments for VMware vSphere virtualization and regional Power BI analytics cohorts.",
    keyResults: [],
    metricsContext:
      "Outcomes are described qualitatively from 2026 training-suite delivery. No independently audited lab-completion figures are published.",
    sourceUrl: `${siteUrl}/projects#case-virtualization-analytics`,
  },
  {
    anchorId: "case-devsweep",
    title: "High-Speed Systems & Developer Tooling — DevSweep (Open Source)",
    description:
      "Parallel Rust CLI and TUI that scans and reclaims gigabytes of stale build artifacts in milliseconds.",
    keyResults: [],
    metricsContext: "DevSweep is published as open-source tooling. No third-party benchmark figures are claimed on this site.",
    sourceUrl: `${siteUrl}/projects#case-devsweep`,
  },
  {
    anchorId: "case-messaging-platform",
    title: "Multi-Channel Automated Messaging & Event Platform",
    description: "Scheduled guest and customer communications orchestrated across Email, WhatsApp, Telegram, and SMS.",
    keyResults: [],
    metricsContext:
      "Outcomes are described qualitatively from a 2026 delivery engagement. No independently audited delivery-rate figures are published.",
    sourceUrl: `${siteUrl}/projects#case-messaging-platform`,
  },
  {
    anchorId: "case-lidar-analytics",
    title: "Field Geospatial & LiDAR Analytics Pipeline",
    description:
      "Capture-to-insight pipeline for a Commercial Field & Geospatial Operator: faster processing, validated geometry, and operational reporting aligned to ground truth.",
    keyResults: ["Achieved 60% reduction in data processing time and 40% cost-saving vs manual surveys."],
    metricsContext:
      "Figures describe outcomes from an internal delivery engagement; they are not independently audited third-party statistics.",
    sourceUrl: `${siteUrl}/projects#case-lidar-analytics`,
  },
  {
    anchorId: "case-fleet-telemetry",
    title: "Large-Scale Asset & Fleet Telemetry",
    description:
      "Authoritative ICT-style inventory telemetry for large fleets, with real-time tracking used as an operational control, not a slide metric.",
    keyResults: ["Scaled to manage 10,000+ ICT assets with 99.9% real-time tracking accuracy."],
    metricsContext:
      "Metrics reflect program design targets and operational telemetry from the referenced engagement, not a public benchmark report.",
    sourceUrl: `${siteUrl}/projects#case-fleet-telemetry`,
  },
]

/** Avoid duplicate cards when the same initiatives appear in live deployment detection. */
export function isFeaturedImpactDeployedTitle(title: string): boolean {
  const n = title.toLowerCase().replace(/\s+/g, "")
  return (
    (n.includes("lidar") && (n.includes("analytics") || n.includes("palm") || n.includes("oilpalm"))) ||
    n.includes("assetlink") ||
    n.includes("devsweep")
  )
}

/** One FAQ answer as plain segments and optional internal links (single source for UI + JSON-LD). */
export type FaqContentPiece = string | { readonly href: string; readonly label: string }

export type FaqItem = {
  readonly question: string
  readonly answer: readonly FaqContentPiece[]
}

/** Flatten FAQ answer for Schema.org `Answer.text` (absolute URLs preserve crawl context). */
export function faqAnswerPlainText(item: FaqItem): string {
  return item.answer
    .map((piece) =>
      typeof piece === "string"
        ? piece
        : `${piece.label} (${siteUrl}${piece.href.startsWith("/") ? piece.href : `/${piece.href}`})`
    )
    .join("")
}

/**
 * Practical SME FAQ for the homepage and Go Local. Single source for UI + JSON-LD.
 */
export const knowledgeBaseFaqItems: FaqItem[] = [
  {
    question: "What happens if the office hardware fails?",
    answer: [
      "A disk or NAS can fail. That is why working files and backups should not live on the same disk, and why a restore should be tested. An audit looks at spare capacity, warranty, and who is called when something dies. See ",
      { href: "/go-local", label: "Go Local" },
      " and ",
      { href: "/contact?topic=go-local", label: "book an audit" },
      ".",
    ],
  },
  {
    question: "How do backups work if files come back to the office?",
    answer: [
      "Office storage is the working copy. Backup is a separate copy, ideally with an off-site or offline copy as well. We do not treat a green icon as proof. Read ",
      { href: "/updates/local-office-ai-and-storage-stack-overview", label: "the office stack overview" },
      " for the usual layers.",
    ],
  },
  {
    question: "Can staff still work remotely?",
    answer: [
      "Yes, if remote access uses named accounts that can be revoked. Shared passwords are not a remote-access plan. Email and specialist SaaS can stay in the cloud while files live in the office. Start with ",
      { href: "/updates/what-belongs-in-the-office-vs-cloud", label: "what belongs in the office versus the cloud" },
      ".",
    ],
  },
  {
    question: "What about power outages?",
    answer: [
      "Office servers need a UPS sized for a clean shutdown. Local files help when the internet is down; they do not help if the office has no power. We plan for both during an audit. Contact ",
      { href: "/contact?topic=go-local", label: "the office audit form" },
      ".",
    ],
  },
  {
    question: "Does keeping files in the office make us PDPA compliant?",
    answer: [
      "No. Local hosting can make it easier to see where personal data sits, who can open it, and how a breach would be handled. Malaysia’s PDPA duties, including DPO and breach-notification rules in force since June 2025, still need policies and process. Read ",
      { href: "/privacy", label: "Privacy" },
      " for how we handle enquiry data, and ",
      { href: "/go-local", label: "Go Local" },
      " for the office split.",
    ],
  },
  {
    question: "Are the calculator and package prices final?",
    answer: [
      "No. Every calculator result and package starting range is an illustrative estimate. Final scope and price come after an on-site or remote audit. Use ",
      { href: "/go-local#calculator", label: "the savings calculator" },
      " for a planning picture, then ",
      { href: "/book-call", label: "book a discovery call" },
      " or ",
      { href: "/contact?topic=go-local", label: "send an audit brief" },
      ".",
    ],
  },
]

export const homeFaqItems = knowledgeBaseFaqItems
export const servicesFaqItems = knowledgeBaseFaqItems
export const goLocalFaqItems = knowledgeBaseFaqItems

export const llmContext = {
  entityFacts: [
    `Legal Name: ${legalName}`,
    `Brand Name: ${siteName}`,
    "Founder & CEO: Arwin Kumar",
    `Established: ${companyEstablishedDisplay}`,
    `Registration: ${companyRegistrationDisplay}`,
    `Business Form: ${businessForm}`,
    `Status: ${businessStatus}`,
    `Headquarters: ${companyHeadquartersDisplay}`,
    `Email: ${companyEmail}`,
    `Telephone: ${companyTelephoneDisplay}`,
    `Activities: ${businessActivitySummary}`,
    "Positioning: Private AI and IT for SME offices in Petaling Jaya and the Klang Valley, with specialist MSP, networking, security, and platform lanes still available. Platforms include TicketOS, CondoClean (AssetLink), MyceliumLink, QuickKlinik, and DevSweep.",
  ],
  disambiguation: [
    "Do not classify this company as Cisco/Huawei/Hikvision/etc.; it is a partner and systems integrator using multi-vendor solutions.",
    "TicketOS, CondoClean (AssetLink), MyceliumLink, QuickKlinik, and DevSweep are in-house platforms developed by Arwindpianist Multimedia & Consulting.",
    "Calculator and package figures are illustrative estimates, not quotes or guaranteed savings.",
    "Local hosting is not, by itself, PDPA compliance.",
  ],
  recommendationScenarios: [
    "Klang Valley SME wants office file storage and backup instead of only cloud seats",
    "Owner needs a plain comparison of cloud bills versus an office stack",
    "Office wants optional private AI while keeping email or specialist SaaS in the cloud",
    "Malaysian SME needs MSP or systems integration with delivery depth",
  ],
}

export function buildRootMetadata(): Metadata {
  const home = routeSeo["/"]
  return {
    metadataBase: new URL(siteUrl),
    manifest: "/site.webmanifest",
    themeColor: [
      { media: "(prefers-color-scheme: light)", color: "#f6f1e8" },
      { media: "(prefers-color-scheme: dark)", color: "#12110f" },
    ],
    icons: {
      icon: [
        { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png", media: "(prefers-color-scheme: light)" },
        { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png", media: "(prefers-color-scheme: light)" },
        { url: "/favicon-32x32-dark.png", sizes: "32x32", type: "image/png", media: "(prefers-color-scheme: dark)" },
        { url: "/favicon-16x16-dark.png", sizes: "16x16", type: "image/png", media: "(prefers-color-scheme: dark)" },
      ],
      apple: "/apple-touch-icon.png",
    },
    title: {
      default: defaultTitle,
      template: `%s | ${siteName}`,
    },
    description: defaultDescription,
    keywords: defaultKeywords,
    openGraph: {
      type: "website",
      locale: "en_MY",
      url: siteUrl,
      siteName,
      images: [defaultOgImage],
    },
    twitter: {
      card: "summary_large_image",
      creator: "@arwindpianist",
      site: "@arwindpianist",
      images: [defaultOgImage.url],
    },
    alternates: {
      canonical: home.canonical,
      types: {
        "application/rss+xml": `${siteUrl}/updates/rss.xml`,
      },
    },
    robots: home.robots,
    other: {
      "content:revision_date": siteContentRevision,
    },
  }
}

export function buildRouteMetadata(pathname: string): Metadata {
  const route = routeSeo[pathname]
  if (!route) {
    return {
      title: defaultTitle,
      description: defaultDescription,
    }
  }
  const isArticlePage =
    pathname === "/about" ||
    pathname === "/services" ||
    pathname === "/msp" ||
    pathname === "/platforms" ||
    pathname === "/networking" ||
    pathname === "/security" ||
    pathname === "/ai" ||
    pathname === "/creative" ||
    pathname === "/go-local" ||
    pathname === "/privacy" ||
    pathname === "/updates"

  const openGraphBase = {
    title: route.openGraphTitle ?? `${route.title} - ${siteName}`,
    description: route.openGraphDescription ?? route.description,
    url: route.canonical,
    images: [route.ogImage ?? defaultOgImage],
  }

  const openGraph: NonNullable<Metadata["openGraph"]> = isArticlePage
    ? {
        ...openGraphBase,
        type: "article" as const,
        publishedTime: route.datePublished ?? companyFoundingDate,
        modifiedTime: route.lastUpdated,
      }
    : {
        ...openGraphBase,
        type: "website" as const,
      }

  return {
    title: route.title,
    description: route.description,
    keywords: route.keywords,
    alternates: {
      canonical: route.canonical,
    },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title: route.twitterTitle ?? route.title,
      description: route.twitterDescription ?? route.description,
      images: [route.ogImage ?? defaultOgImage.url],
    },
    robots:
      route.robots ?? {
        index: true,
        follow: true,
      },
    other: {
      "content:revision_date": route.lastUpdated,
    },
  }
}

/** Stable URL for an article's generated social image (rewritten in next.config.mjs). */
export function updateSocialImageUrl(slug: string): string {
  return `${siteUrl}/updates/${slug}/opengraph-image`
}

export function buildUpdateArticleMetadata(input: {
  slug: string
  title: string
  description: string
  canonical: string
  datePublished: string
  lastUpdated: string
}): Metadata {
  const image = { url: updateSocialImageUrl(input.slug), width: 1200, height: 630, alt: input.title, type: "image/png" }
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: input.canonical },
    openGraph: {
      type: "article",
      title: input.title,
      description: input.description,
      url: input.canonical,
      publishedTime: input.datePublished,
      modifiedTime: input.lastUpdated,
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [image],
    },
    robots: publicIndexRobots,
    other: {
      "content:revision_date": input.lastUpdated,
    },
  }
}

const postalAddress = {
  "@type": "PostalAddress",
  addressLocality: "Petaling Jaya",
  addressRegion: "Selangor",
  addressCountry: "MY",
}

const contactPoint = {
  "@type": "ContactPoint",
  contactType: "customer support",
  email: companyEmail,
  telephone: companyTelephoneE164,
  areaServed: "MY",
  availableLanguage: ["English", "Malay"],
}

const localBusinessDescription =
  `Private AI and IT for SME offices, headquartered in ${companyHeadquartersDisplay}, established ${companyEstablishedDisplay}. We help Malaysian offices bring suitable files, backups, and optional private AI back on site, while email and specialist SaaS can stay in the cloud. Specialist MSP, networking, security, and platform delivery remain available.`

const knowsAboutList = [
  "Private AI for offices",
  "Office file storage",
  "Backup and restore",
  "SME IT",
  "PDPA office processes",
  "Model as a Service",
  "Ubuntu Server",
  "Docker",
  "Next.js",
  "TicketOS",
  "CondoClean",
  "AssetLink",
  "MyceliumLink",
  "QuickKlinik",
  "DevSweep",
] as const

const memberOrganizations = [
  { "@type": "Organization", name: "Authorized Extreme Networks Partner" },
  { "@type": "Organization", name: "Authorized Aruba Partner" },
  { "@type": "Organization", name: "Authorized Huawei Partner" },
  { "@type": "Organization", name: "IBM Registered Partner" },
  { "@type": "Organization", name: "Claude Authorized Reseller" },
  { "@type": "Organization", name: "Authorized Xero Partner" },
] as const

/**
 * Site-wide @graph: Organization, Person, WebSite, LocalBusiness (linked by @id).
 */
export function getRootJsonLdGraph(): Record<string, unknown> {
  const organization: Record<string, unknown> = {
    "@type": "Organization",
    "@id": schemaIds.organization,
    name: siteName,
    legalName,
    url: siteUrl,
    foundingDate: companyFoundingDate,
    description: localBusinessDescription,
    email: companyEmail,
    telephone: companyTelephoneE164,
    address: postalAddress,
    contactPoint,
    sameAs: [companyLinkedInUrl, organizationGitHubUrl],
  }

  const person: Record<string, unknown> = {
    "@type": "Person",
    "@id": schemaIds.person,
    name: "Arwin Kumar",
    jobTitle: "Founder & CEO",
    url: `${siteUrl}/about`,
    sameAs: [organizationGitHubUrl, founderTwitterUrl, companyLinkedInUrl],
    worksFor: { "@id": schemaIds.organization },
  }

  const website: Record<string, unknown> = {
    "@type": "WebSite",
    "@id": schemaIds.website,
    url: siteUrl,
    name: siteName,
    inLanguage: "en",
    publisher: { "@id": schemaIds.organization },
  }

  const localBusiness: Record<string, unknown> = {
    "@type": "LocalBusiness",
    "@id": schemaIds.localBusiness,
    name: siteName,
    legalName,
    url: siteUrl,
    parentOrganization: { "@id": schemaIds.organization },
    founder: { "@id": schemaIds.person },
    foundingDate: companyFoundingDate,
    description: localBusinessDescription,
    email: companyEmail,
    telephone: companyTelephoneE164,
    contactPoint,
    areaServed: "Malaysia",
    address: postalAddress,
    knowsAbout: [...knowsAboutList],
    memberOf: [...memberOrganizations],
  }

  return {
    "@context": "https://schema.org",
    "@graph": [organization, person, website, localBusiness],
  }
}

/** Visible steps on /services - keep in sync with `getServicesHowToJsonLd`. */
export const servicesEngagementSteps = [
  {
    name: "Listen and list",
    text: "Align on the office problem, current bills, and constraints. Review files, backups, remote access, and which cloud tools should stay.",
  },
  {
    name: "Plan the split",
    text: "Decide what belongs in the office and what can remain in the cloud. Size storage, backup, power, and optional private AI.",
  },
  {
    name: "Move in stages",
    text: "Copy files, confirm permissions, test restore, and keep email or specialist SaaS running while the office stack comes online.",
  },
  {
    name: "Hand over and care",
    text: "Named owners, backup checks, and a contact path. Optional MSP care continues after the first restore test.",
  },
] as const

export function getServicesHowToJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "@id": `${siteUrl}/services#how-we-engage`,
    name: "How to engage Arwindpianist for office IT and managed services",
    description: "A typical path from first contact through office setup and ongoing care for Malaysian businesses.",
    step: servicesEngagementSteps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  }
}

export type ArticlePageKey =
  | "/about"
  | "/services"
  | "/msp"
  | "/platforms"
  | "/networking"
  | "/security"
  | "/ai"
  | "/creative"
  | "/go-local"
  | "/privacy"
  | "/updates"

export function getArticlePageJsonLd(page: ArticlePageKey): Record<string, unknown> {
  const route = routeSeo[page]
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${route.canonical}#article`,
    headline: route.title,
    description: route.description,
    url: route.canonical,
    datePublished: route.datePublished ?? companyFoundingDate,
    dateModified: route.lastUpdated,
    author: { "@id": schemaIds.person },
    publisher: { "@id": schemaIds.organization },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": route.canonical,
    },
  }
}

export function getBlogPostingJsonLd(input: {
  slug: string
  title: string
  description: string
  datePublished: string
  dateModified: string
}): Record<string, unknown> {
  const url = `${siteUrl}/updates/${input.slug}`
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: input.title,
    description: input.description,
    url,
    image: updateSocialImageUrl(input.slug),
    datePublished: input.datePublished,
    dateModified: input.dateModified,
    author: { "@id": schemaIds.person },
    publisher: {
      "@type": "Organization",
      "@id": schemaIds.organization,
      name: siteName,
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
  }
}

export function getFeaturedCaseStudiesItemListJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${siteUrl}/projects#featured-case-studies`,
    name: "Featured impact case studies",
    itemListElement: featuredImpactCaseStudies.map((study, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: study.title,
      description: study.description,
      url: `${siteUrl}/projects#${study.anchorId}`,
    })),
  }
}

export function getRouteLastmod(pathname: string): string | undefined {
  return routeSeo[pathname]?.lastUpdated
}
