const fs = require("node:fs")
const path = require("node:path")

function parseFrontmatterDate(filePath) {
  const raw = fs.readFileSync(filePath, "utf8")
  const updated = raw.match(/^updated:\s*"?([0-9]{4}-[0-9]{2}-[0-9]{2})"?/m)
  const date = raw.match(/^date:\s*"?([0-9]{4}-[0-9]{2}-[0-9]{2})"?/m)
  return (updated && updated[1]) || (date && date[1]) || "2027-01-08"
}

function lastmodFor(routePath) {
  if (routePath.startsWith("/updates/") && routePath !== "/updates") {
    const slug = routePath.replace("/updates/", "")
    const filePath = path.join(process.cwd(), "content", "updates", `${slug}.md`)
    if (fs.existsSync(filePath)) {
      return parseFrontmatterDate(filePath)
    }
  }

  const seo = fs.readFileSync(path.join(process.cwd(), "lib", "site-seo.ts"), "utf8")
  const escaped = routePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
  const block = seo.match(new RegExp(`"${escaped}":\\s*\\{[\\s\\S]*?lastUpdated:\\s*"([^"]+)"`))
  if (block) return block[1]
  return "2027-01-08"
}

function publishedUpdatePaths() {
  const dir = path.join(process.cwd(), "content", "updates")
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith(".md"))
    .filter((file) => {
      const raw = fs.readFileSync(path.join(dir, file), "utf8")
      return !/^draft:\s*true/m.test(raw)
    })
    .map((file) => `/updates/${file.replace(/\.md$/, "")}`)
}

/**
 * Sitemap + robots.txt generator (next-sitemap).
 *
 * IMPORTANT: `npm run build` runs `postbuild` → next-sitemap overwrites
 * `public/robots.txt`. Maintain crawler rules here, not only by editing
 * the committed `public/robots.txt` snapshot.
 *
 * @type {import('next-sitemap').IConfig}
 */
module.exports = {
  siteUrl: "https://arwindpianist.com",
  generateRobotsTxt: true,
  changefreq: "daily",
  priority: 1.0,
  sitemapSize: 5000,
  exclude: ["/payment-success", "/markdown", "/markdown/*", "/updates/rss.xml", "/book-call/success"],
  additionalPaths: async () => {
    const extras = ["/contact", "/go-local", "/updates", "/privacy", ...publishedUpdatePaths()]
    return extras.map((loc) => ({
      loc,
      lastmod: lastmodFor(loc),
      changefreq: "daily",
      priority: 1.0,
    }))
  },
  transform: async (config, routePath) => {
    if (routePath === "/payment-success" || routePath.startsWith("/markdown")) {
      return null
    }
    return {
      loc: routePath,
      changefreq: config.changefreq,
      priority: config.priority,
      lastmod: lastmodFor(routePath),
    }
  },
  robotsTxtOptions: {
    policies: [
      { userAgent: "*", allow: "/" },
      { userAgent: "GPTBot", allow: "/" },
      { userAgent: "Google-Extended", allow: "/" },
      { userAgent: "ChatGPT-User", allow: "/" },
      { userAgent: "ClaudeBot", allow: "/" },
      { userAgent: "anthropic-ai", allow: "/" },
      { userAgent: "PerplexityBot", allow: "/" },
      { userAgent: "CCBot", allow: "/" },
    ],
  },
}
