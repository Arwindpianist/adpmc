import { siteUrl } from "@/lib/site-seo"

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
