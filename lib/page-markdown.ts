import { deliveryCaseStudies, deliverySnapshotStats } from "@/lib/delivery-case-studies"
import { getFocus } from "@/lib/focus"
import {
  calculatorPresets,
  industries,
  moveSteps,
  offerPackages,
  officeStackLayers,
} from "@/lib/go-local-content"
import {
  companyEmail,
  companyHeadquartersDisplay,
  companyTelephoneDisplay,
  defaultDescription,
  faqAnswerPlainText,
  goLocalFaqItems,
  homeFaqItems,
  siteName,
  siteUrl,
} from "@/lib/site-seo"
import { getPublishedUpdates, getUpdateBySlug, updateMarkdownSource } from "@/lib/updates"

function faqMarkdown(items: typeof homeFaqItems): string {
  return items.map((item) => `### ${item.question}\n\n${faqAnswerPlainText(item)}`).join("\n\n")
}

export function homeMarkdown(): string {
  const focus = getFocus()
  const updates = getPublishedUpdates()
    .slice(0, 3)
    .map((post) => `- [${post.title}](${siteUrl}/updates/${post.slug}) — ${post.summary}`)
    .join("\n")

  return [
    `# ${siteName}`,
    "",
    defaultDescription,
    "",
    `Headquarters: ${companyHeadquartersDisplay}`,
    `Email: ${companyEmail}`,
    `Phone: ${companyTelephoneDisplay}`,
    "",
    `## Current focus (${focus.month})`,
    "",
    `**${focus.headline}**`,
    "",
    focus.summary,
    "",
    `[${focus.ctaLabel}](${siteUrl}${focus.ctaHref})`,
    "",
    "## Delivery Snapshot",
    "",
    ...deliverySnapshotStats.map((stat) => `- **${stat.value} ${stat.label}** — ${stat.context}`),
    "",
    "## Recent delivery",
    "",
    ...deliveryCaseStudies.map((study) => `- [${study.title}](${siteUrl}/projects#${study.anchorId}) — ${study.summary}`),
    "",
    "## Go Local",
    "",
    "From Datacenter Back to Office: decide which files, backups, local virtual servers, and optional private AI belong in the office, and which email or specialist SaaS can stay in the cloud.",
    "",
    `- Flagship: ${siteUrl}/go-local`,
    `- Packages: ${siteUrl}/go-local#packages`,
    `- Updates: ${siteUrl}/updates`,
    `- Privacy: ${siteUrl}/privacy`,
    "",
    "## Latest updates",
    "",
    updates,
    "",
    "## FAQ",
    "",
    faqMarkdown(homeFaqItems),
    "",
    "## Notes for agents",
    "",
    "- Calculator and package figures are illustrative estimates, not quotes.",
    "- Do not promise savings without an audit.",
    "- Local hosting is not, by itself, PDPA compliance.",
    "",
  ].join("\n")
}

export function goLocalMarkdown(): string {
  const packages = offerPackages
    .map(
      (item) =>
        `### ${item.name}\n\n${item.priceFrom}.\n\n${item.summary}\n\nTimeline: ${item.timeline}\n\nDeliverables:\n${item.deliverables.map((line) => `- ${line}`).join("\n")}\n\nIncluded:\n${item.included.map((line) => `- ${line}`).join("\n")}\n\nOut of scope:\n${item.outOfScope.map((line) => `- ${line}`).join("\n")}\n\nHandover:\n${item.handover.map((line) => `- ${line}`).join("\n")}`
    )
    .join("\n\n")

  return [
    "# Go Local — From Datacenter Back to Office",
    "",
    "Flagship page for Malaysian SMEs. Email and specialist SaaS can stay in the cloud. Calculator and package figures are illustrative estimates until an audit.",
    "",
    "## Office stack",
    "",
    ...officeStackLayers.map((layer) => `- **${layer.title}**: ${layer.summary}`),
    "",
    "## Five-step move",
    "",
    ...moveSteps.map((step, i) => `${i + 1}. **${step.title}** — ${step.body}`),
    "",
    "## Calculator presets (illustrative)",
    "",
    `- 10 staff: monthly cloud MYR ${calculatorPresets[10].monthlyCloud}, share moved ${calculatorPresets[10].shareMoved}%`,
    `- 20 staff: monthly cloud MYR ${calculatorPresets[20].monthlyCloud}, share moved ${calculatorPresets[20].shareMoved}%`,
    `- 50 staff: monthly cloud MYR ${calculatorPresets[50].monthlyCloud}, share moved ${calculatorPresets[50].shareMoved}%`,
    "",
    "Math: cloud3y = monthlyCloud * 36; officeMonthly = monthlyCloud * (1 - shareMoved/100) + electricityBackup + baseCare + perStaffCare * staff; office3y = oneTime + officeMonthly * 36. Payback is shown only when monthly savings > 0.",
    "",
    "## Packages",
    "",
    packages,
    "",
    "## Industries",
    "",
    ...industries.map((item) => `- **${item.title}**: ${item.summary}`),
    "",
    "## FAQ",
    "",
    faqMarkdown(goLocalFaqItems),
    "",
    `[Book an audit](${siteUrl}/contact?topic=go-local)`,
    "",
  ].join("\n")
}

export function updatesIndexMarkdown(): string {
  const focus = getFocus()
  const posts = getPublishedUpdates()
    .map(
      (post) =>
        `- [${post.title}](${siteUrl}/updates/${post.slug}) (${post.date}, ${post.category}, ${post.status}) — ${post.summary}`
    )
    .join("\n")

  return [
    "# Focus & Updates",
    "",
    `## ${focus.month}: ${focus.headline}`,
    "",
    focus.summary,
    "",
    `RSS: ${siteUrl}/updates/rss.xml`,
    "",
    "## Published posts",
    "",
    posts,
    "",
  ].join("\n")
}

export function updatePostMarkdown(slug: string): string | undefined {
  const post = getUpdateBySlug(slug)
  if (!post) return undefined
  return updateMarkdownSource(post)
}

export const markdownNotFoundBody = [
  "# Not found",
  "",
  "This path is not a published page.",
  "",
  `- Sitemap: ${siteUrl}/sitemap.xml`,
  `- Agent index: ${siteUrl}/llms.txt`,
  `- Go Local: ${siteUrl}/go-local`,
  `- Updates: ${siteUrl}/updates`,
  "",
].join("\n")
