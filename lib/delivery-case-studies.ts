/** NDA-safe 2026 delivery stories. Verified metrics only; everything else is qualitative. */

export type DeliveryCaseStudy = {
  anchorId: string
  title: string
  year: string
  summary: string
  challenge: string
  built: string
  impact: string
  readonly keyResults: readonly string[]
  metricsContext: string
}

export const deliverySnapshotStats = [
  {
    value: "68+",
    label: "Partner Platforms",
    context: "Vendor catalogue",
  },
  {
    value: "6",
    label: "Formal Authorized Vendor Programs",
    context: "Buyer warranty paths",
  },
  {
    value: "60%",
    label: "Faster Processing",
    context: "LiDAR data pipeline",
  },
  {
    value: "40%",
    label: "Workflow Cost Reduction",
    context: "vs. manual surveys",
  },
  {
    value: "10,000+",
    label: "Assets Tracked at 99.9%",
    context: "ICT fleet telemetry",
  },
] as const

export const deliveryCaseStudies: readonly DeliveryCaseStudy[] = [
  {
    anchorId: "case-training-portal",
    title: "Malaysian Corporate Training & Consulting Portal (2026)",
    year: "2026",
    summary:
      "Full-stack course catalog, regional and international pricing, partner referral portals, dual-gateway checkout, and TOTP-hardened admin access.",
    challenge:
      "A Malaysian Corporate Training & Consulting Provider was taking registrations by hand. International buyers hit USD/MYR billing friction, and partner referrals were hard to track after the first enquiry.",
    built:
      "We built a course catalog with a regional and international pricing engine, partner referral portals, and dual-gateway checkout: Razorpay Curlec for local collection, with Stripe as a fallback and locked FX so the quoted currency stayed stable. Admin access was hardened with TOTP, and bot-token handling was tightened so automated abuse could not sit on the same path as staff login.",
    impact:
      "Enrollments moved off manual registers. Local and international payment stayed available if one gateway had a bad day. Finance no longer had to reconcile partner referrals and checkout records by hand.",
    keyResults: [],
    metricsContext:
      "Outcomes are described qualitatively from a 2026 delivery engagement. No independently audited conversion or revenue figures are published.",
  },
  {
    anchorId: "case-resilience-simulator",
    title: "Enterprise Cyber-Resilience & Operations Simulator (2026)",
    year: "2026",
    summary:
      "Interactive multi-day crisis simulation for EU DORA and operational-resilience training cohorts.",
    challenge:
      "An Enterprise Operational-Resilience Training Program found that static slide decks did not prepare teams for live outages, decision pressure, or compliance drills.",
    built:
      "We built a real-time multi-day scenario simulator with live decision branching and cohort tracking, so facilitators could run the same crisis path across a room and still see where each team diverged.",
    impact:
      "Enterprise IT and risk teams practised readiness on a live scenario instead of a slide review. Facilitators could see cohort progress without turning the exercise into a paper mark-up.",
    keyResults: [],
    metricsContext:
      "Outcomes are described qualitatively from a 2026 delivery engagement. No independently audited training-effectiveness figures are published.",
  },
  {
    anchorId: "case-virtualization-analytics",
    title: "Enterprise Virtualization & Data Analytics Training Suites (2026)",
    year: "2026",
    summary:
      "Hands-on engineering environments for VMware vSphere virtualization and regional Power BI analytics cohorts.",
    challenge:
      "A Regional Data & BI Training Cohort and related virtualization classes needed lab environments that behaved like production, not a slide walkthrough of menus.",
    built:
      "We delivered interactive hands-on suites for VMware vSphere virtualization and Power BI analytics, so participants could build, break, and recover the same class of systems used in live offices.",
    impact:
      "The work shows the same infrastructure and virtualization command used to move offices onto local virtual servers. Training depth and office delivery share one engineering foundation.",
    keyResults: [],
    metricsContext:
      "Outcomes are described qualitatively from 2026 training-suite delivery. No independently audited lab-completion figures are published.",
  },
  {
    anchorId: "case-devsweep",
    title: "High-Speed Systems & Developer Tooling — DevSweep (2026, Open Source)",
    year: "2026",
    summary:
      "Parallel Rust CLI and TUI that scans and reclaims gigabytes of stale build artifacts in milliseconds.",
    challenge:
      "Developer machines and build hosts fill with regenerable caches. Manual cleanup is slow, easy to get wrong, and rarely treated as infrastructure work.",
    built:
      "DevSweep is an open-source parallel Rust CLI and TUI. It scans stale build artifacts and reclaims space with confirm-before-delete controls, aimed at engineers who want a fast local tool rather than a web dashboard.",
    impact:
      "The project is evidence of low-level systems performance work: native tooling, not only web templates. It sits beside office delivery as proof that the same team can ship fast, reliable local software.",
    keyResults: [],
    metricsContext:
      "DevSweep is published as open-source tooling. No third-party benchmark figures are claimed on this site.",
  },
  {
    anchorId: "case-messaging-platform",
    title: "Multi-Channel Automated Messaging & Event Platform (2026)",
    year: "2026",
    summary:
      "Scheduled guest and customer communications orchestrated across Email, WhatsApp, Telegram, and SMS.",
    challenge:
      "Event and customer teams were sending reminders by hand across several apps, so a missed WhatsApp or a late email meant a missed guest.",
    built:
      "We built a scheduled messaging platform that orchestrates guest and customer communications across Email, WhatsApp, Telegram, and SMS from one operational calendar.",
    impact:
      "Reminders and event notices left on a timetable instead of a staff member’s memory. Channel choice stayed flexible when one app was a poor fit for a particular guest.",
    keyResults: [],
    metricsContext:
      "Outcomes are described qualitatively from a 2026 delivery engagement. No independently audited delivery-rate figures are published.",
  },
  {
    anchorId: "case-lidar-analytics",
    title: "Field Geospatial & LiDAR Analytics Pipeline",
    year: "Verified metrics",
    summary:
      "Capture-to-insight pipeline for a Commercial Field & Geospatial Operator: faster processing, validated geometry, and operational reporting aligned to ground truth.",
    challenge:
      "Manual survey workflows were slow and expensive for large field datasets. Geometry still had to be validated against ground truth before operations could trust the report.",
    built:
      "We delivered a LiDAR capture-to-insight pipeline that turns field capture into validated geometry and operational reporting, so analysts spend less time on repetitive processing.",
    impact:
      "Processing became materially faster and cheaper than the manual survey workflow. Figures below are from an internal delivery engagement, not a public benchmark.",
    keyResults: [
      "Achieved 60% reduction in data processing time and 40% cost-saving vs manual surveys.",
    ],
    metricsContext:
      "Figures describe outcomes from an internal delivery engagement; they are not independently audited third-party statistics.",
  },
  {
    anchorId: "case-fleet-telemetry",
    title: "Large-Scale Asset & Fleet Telemetry",
    year: "Verified metrics",
    summary:
      "Authoritative ICT-style inventory telemetry for large fleets, with real-time tracking used as an operational control, not a slide metric.",
    challenge:
      "A large asset estate could not be managed from spreadsheets. Operations needed a live view of where ICT assets were and whether the record matched the floor.",
    built:
      "We delivered fleet telemetry that tracks ICT assets as an operational system: identity, location, and status in one record, with field accountability where the engagement required it.",
    impact:
      "The estate scaled past ten thousand assets with high real-time tracking accuracy. Figures below reflect program telemetry from the referenced engagement, not a public benchmark report.",
    keyResults: [
      "Scaled to manage over 10,000+ ICT assets with 99.9% real-time tracking accuracy.",
    ],
    metricsContext:
      "Metrics reflect program design targets and operational telemetry from the referenced engagement, not a public benchmark report.",
  },
] as const
