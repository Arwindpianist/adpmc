/** Certified reseller / authorized program designations (E-E-A-T, trust signals). */
export const partnerAuthorizationPrograms = [
  "Authorized Extreme Networks Partner",
  "Authorized Aruba Partner",
  "Authorized Huawei Partner",
  "IBM Registered Partner",
  "Claude Authorized Reseller",
  "Authorized Xero Partner",
] as const

export type AuthorizedPartnerCard = {
  id: string
  name: string
  designation: string
  summary: string
  buyerMeaning: readonly string[]
}

/** Buyer-facing authorized designations, including Zoho and Razorpay Curlec. */
export const authorizedPartnerCards: readonly AuthorizedPartnerCard[] = [
  {
    id: "extreme",
    name: "Extreme Networks",
    designation: "Authorized Extreme Networks Partner",
    summary: "Genuine Extreme switching and wireless, sourced through an authorized path rather than a grey-market box.",
    buyerMeaning: [
      "Hardware is sourced as an authorized partner, so serials and warranty sit on a real channel.",
      "Warranty and RMA follow Extreme’s partner path instead of an unknown reseller.",
      "Support can go back through the same partner relationship when a switch or AP needs a replacement.",
    ],
  },
  {
    id: "aruba",
    name: "Aruba",
    designation: "Authorized Aruba Partner",
    summary: "Authorized Aruba wireless and switching for offices that need a supported campus network.",
    buyerMeaning: [
      "Genuine Aruba kit with a warranty path the buyer can actually use.",
      "Licensing and support stay aligned to the authorized program, not a one-off import.",
      "When an access point fails, replacement is a partner process, not a hunt for a spare on a marketplace.",
    ],
  },
  {
    id: "huawei",
    name: "Huawei",
    designation: "Authorized Huawei Partner",
    summary: "Authorized Huawei networking and related infrastructure where that stack is the right fit.",
    buyerMeaning: [
      "Sourcing stays on an authorized channel, which matters for warranty and genuine firmware.",
      "The buyer gets a documented support path instead of an untraceable shipment.",
      "We still choose the vendor that fits the office; authorization is not a reason to force one brand.",
    ],
  },
  {
    id: "ibm",
    name: "IBM",
    designation: "IBM Registered Partner",
    summary: "Registered IBM partner status for buyers who need a named path into IBM software and infrastructure.",
    buyerMeaning: [
      "Registration is a formal designation, not a logo borrowed from a datasheet.",
      "Procurement can point to a registered partner when IBM coverage or licensing is in scope.",
      "Support and quoting stay inside a known partner relationship.",
    ],
  },
  {
    id: "claude",
    name: "Claude",
    designation: "Claude Authorized Reseller",
    summary: "Authorized Claude resale for teams that still want a commercial cloud model beside a local AI host.",
    buyerMeaning: [
      "Seats are sourced through an authorized reseller, not a shared personal login.",
      "Billing and account ownership stay with the office, with a named path if access needs to change.",
      "Cloud Claude can remain a fallback when a local model is not the right tool for that task.",
    ],
  },
  {
    id: "xero",
    name: "Xero",
    designation: "Authorized Xero Partner",
    summary: "Authorized Xero partner support for offices that keep accounting in the cloud while files come back on site.",
    buyerMeaning: [
      "Xero stays a specialist SaaS that can remain in the cloud under Go Local.",
      "Authorized partner status gives a real onboarding and support path, not a generic signup link.",
      "The office stack does not try to replace accounting software that already earns its keep.",
    ],
  },
  {
    id: "zoho",
    name: "Zoho",
    designation: "Zoho partner alignment",
    summary: "Zoho apps and calendar booking stay available as specialist cloud tools beside the office stack.",
    buyerMeaning: [
      "Zoho can remain in the cloud for CRM, mail-adjacent, or booking work.",
      "The office does not have to host every SaaS tool to bring files and backups back on site.",
      "Discovery-call booking on this site already uses Zoho calendar availability.",
    ],
  },
  {
    id: "razorpay",
    name: "Razorpay Curlec",
    designation: "Razorpay Curlec payments",
    summary: "Local MYR collection for paid discovery calls and related checkout, with a known Malaysian payment path.",
    buyerMeaning: [
      "Paid calls and scoped checkout can settle in MYR through Razorpay Curlec.",
      "The MYR 100 discovery-call fee can be credited toward a full infrastructure audit.",
    ],
  },
] as const

export type PartnerCategoryTab = {
  id: string
  title: string
  description: string
  items: readonly string[]
}

export const partnerCategoryTabs: readonly PartnerCategoryTab[] = [
  {
    id: "hardware",
    title: "Hardware & Virtualization",
    description: "Office hosts, storage, and hypervisors used when files and virtual servers come back on site.",
    items: ["Dell", "HPE", "Proxmox", "TrueNAS", "Red Hat", "Docker"],
  },
  {
    id: "networking",
    title: "Networking & Firewalls",
    description: "Switching, wireless, WAN, and firewalls for offices that still need a supported network under the local stack.",
    items: [
      "Extreme Networks",
      "Aruba",
      "Huawei",
      "Cisco",
      "Fortinet",
      "Palo Alto Networks",
      "Ubiquiti",
      "MikroTik",
      "Juniper",
      "Ruckus Networks",
      "Peplink",
      "TP-Link Omada",
      "Grandstream",
      "Check Point",
      "Sophos",
      "Sangfor Technologies",
    ],
  },
  {
    id: "ai",
    title: "Local & Hybrid AI",
    description: "Open-model hubs, vector stores, and commercial models kept as optional fallbacks beside a local host.",
    items: ["Hugging Face", "Qdrant", "Claude Authorized Reseller", "OpenAI", "Pinecone", "IBM Registered Partner"],
  },
  {
    id: "surveillance",
    title: "Surveillance & Access",
    description: "IP video, VMS, biometrics, and access control when a site needs cameras or doors as well as office IT.",
    items: [
      "Axis",
      "Genetec",
      "Milestone Systems",
      "Hikvision",
      "Hanwha Vision",
      "Dahua",
      "Vivotek",
      "Uniview",
      "Nx Witness",
      "HID Global",
      "Fingertec",
      "Suprema",
      "Salto Systems",
    ],
  },
  {
    id: "cloud",
    title: "Cloud & Data",
    description: "Cloud, data, payments, and specialist SaaS that can stay rented while files and backups move back to the office.",
    items: [
      "Microsoft Azure",
      "AWS",
      "Cloudflare",
      "Vercel",
      "Supabase",
      "PostgreSQL",
      "Prisma",
      "PlanetScale",
      "Redis",
      "Confluent",
      "Xero",
      "Zoho",
      "Razorpay Curlec",
      "Stripe",
      "Odoo",
      "Shopify Plus",
      "Make",
    ],
  },
] as const

export type PartnerEcosystemGroup = {
  id: string
  title: string
  description: string
  items: readonly string[]
}

/** Full partner and vendor catalogue for /partners and structured references. */
export const partnerEcosystemGroups: readonly PartnerEcosystemGroup[] = [
  {
    id: "authorized",
    title: "Authorized programs",
    description:
      "Formal partner programs that support sourcing integrity, warranty paths, deployment confidence, and long-term support.",
    items: [
      "Extreme Networks",
      "Aruba",
      "Huawei",
      "IBM Registered Partner",
      "Claude Authorized Reseller",
      "Xero",
      "Zoho",
      "Razorpay Curlec",
    ],
  },
  {
    id: "networking",
    title: "Networking and infrastructure",
    description:
      "Switching, routing, wireless, unified communications, and site connectivity for MSP and systems integration programs.",
    items: [
      "Cisco",
      "Dell",
      "Grandstream",
      "HPE",
      "Juniper",
      "MikroTik",
      "Peplink",
      "Ruckus Networks",
      "TP-Link Omada",
      "Ubiquiti",
    ],
  },
  {
    id: "cloud",
    title: "Cloud and product delivery",
    description:
      "Hyperscale, edge, container, database, and delivery platforms that power portals, integrations, and software factory programs.",
    items: [
      "AWS",
      "Cloudflare",
      "Docker",
      "Microsoft Azure",
      "PlanetScale",
      "PostgreSQL",
      "Prisma",
      "Proxmox",
      "Red Hat",
      "Redis",
      "Supabase",
      "TrueNAS",
      "Vercel",
    ],
  },
  {
    id: "security",
    title: "Security and networks",
    description:
      "Next-generation firewalls, zero-trust frameworks, and unified security posture from perimeter to endpoint.",
    items: ["Check Point", "Fortinet", "Palo Alto Networks", "Sangfor Technologies", "Sophos"],
  },
  {
    id: "data",
    title: "Data and infrastructure",
    description: "Event streaming and data-plane platforms for real-time enterprise architectures.",
    items: ["Confluent"],
  },
  {
    id: "genai",
    title: "GenAI and data",
    description:
      "Commercial and open-model deployment hubs, vector stores, and RAG infrastructure for transformation programs.",
    items: ["Hugging Face", "OpenAI", "Pinecone", "Qdrant"],
  },
  {
    id: "surveillance",
    title: "Field, surveillance, and access",
    description:
      "IP video, VMS platforms, biometrics, smart credentials, and electronic locking for enterprise and smart-facility sites.",
    items: [
      "Axis",
      "Dahua",
      "Fingertec",
      "Genetec",
      "Hanwha Vision",
      "HID Global",
      "Hikvision",
      "Milestone Systems",
      "Nx Witness",
      "Salto Systems",
      "Suprema",
      "Uniview",
      "Vivotek",
    ],
  },
  {
    id: "fintech",
    title: "FinTech and ERP",
    description:
      "Billing, subscriptions, commerce, and modular ERP/CRM automation for high-volume and multi-channel operations.",
    items: ["Odoo", "Shopify Plus", "Stripe"],
  },
  {
    id: "automation",
    title: "Enterprise automation",
    description: "Visual workflow modeling and middleware integration for cross-system enterprise automation.",
    items: ["Make"],
  },
  {
    id: "in-house",
    title: "In-house platforms",
    description:
      "Proprietary products developed and operated by Arwindpianist Multimedia & Consulting, with live surfaces for evaluation.",
    items: ["TicketOS", "CondoClean (AssetLink)", "QuickKlinik", "MyceliumLink", "DevSweep"],
  },
  {
    id: "creative",
    title: "Creative and audio technology",
    description:
      "Studio interfaces, DSP modeling, virtual instrumentation, and production tooling when creative infrastructure is in scope.",
    items: ["Ableton", "Behringer", "Focusrite", "Native Instruments", "Universal Audio"],
  },
] as const

/** Homepage bento preview — three customer-facing lanes (subset of the full catalogue). */
export const homePartnerEcosystemGroups: readonly PartnerEcosystemGroup[] = [
  {
    id: "home-infrastructure",
    title: "Infrastructure and networking",
    description: "Enterprise switching, routing, wireless, UC, and site connectivity under authorized programs.",
    items: [
      "Extreme Networks",
      "Aruba",
      "Huawei",
      "Cisco",
      "Grandstream",
      "Ruckus Networks",
      "Juniper",
      "Ubiquiti",
      "Palo Alto Networks",
    ],
  },
  {
    id: "home-cloud",
    title: "Cloud and product delivery",
    description: "Hyperscale, edge, data, GenAI, and authorized resale for procurement-led buyers.",
    items: [
      "Microsoft Azure",
      "AWS",
      "Cloudflare",
      "Docker",
      "OpenAI",
      "Vercel",
      "Supabase",
      "IBM Registered Partner",
      "Claude Authorized Reseller",
    ],
  },
  {
    id: "home-surveillance",
    title: "Field and surveillance systems",
    description: "VMS, access control, biometrics, and analytics-driven IP video for enterprise sites.",
    items: [
      "Hikvision",
      "Axis",
      "Genetec",
      "Milestone Systems",
      "HID Global",
      "Hanwha Vision",
      "Vivotek",
      "Suprema",
    ],
  },
] as const

/** Deduplicated partner names for the complete index (alphabetical). */
export function getAlphabeticalPartnerIndex(): string[] {
  const names = new Set<string>()
  for (const group of partnerEcosystemGroups) {
    for (const item of group.items) {
      names.add(item)
    }
  }
  return [...names].sort((a, b) => a.localeCompare(b, "en"))
}

export const partnerEcosystemPartnerCount = getAlphabeticalPartnerIndex().length

const inHouseGroup = partnerEcosystemGroups.find((group) => group.id === "in-house")
export const inHouseProductCount = inHouseGroup?.items.length ?? 0
export const externalVendorCount = partnerEcosystemPartnerCount - inHouseProductCount

export function partnerCatalogueCountLabel(): string {
  return `${externalVendorCount} external vendors plus ${inHouseProductCount} in-house products`
}
