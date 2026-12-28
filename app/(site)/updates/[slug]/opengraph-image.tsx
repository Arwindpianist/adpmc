import { ImageResponse } from "next/og"

import { categoryLabel } from "@/components/updates/UpdateBadges"
import { formatDisplayDate } from "@/lib/format"
import { siteName } from "@/lib/site-seo"
import { getUpdateBySlug } from "@/lib/updates"

export const alt = `Focus & Updates from ${siteName}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"
export const revalidate = 3600

const palette = {
  background: "#f6f1e8",
  card: "#fffaf3",
  heading: "#1c1915",
  muted: "#5c564e",
  primary: "#0f6b66",
  tint: "#e4ece4",
  border: "#e3dccf",
}

const bayer = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

function ditherAccent(width: number, height: number): string {
  const cell = 8
  const rects: string[] = []
  for (let y = 0; y < height / cell; y++) {
    for (let x = 0; x < width / cell; x++) {
      const u = (x * cell) / width
      const v = (y * cell) / height
      const wave = 0.5 + 0.5 * Math.sin(u * 5 + v * 3.2) * Math.cos(v * 4.1 - u * 2)
      const value = wave * 0.65 + v * 0.35
      if (value * 16 > bayer[y % 4][x % 4] + 2) {
        rects.push(`<rect x="${x * cell}" y="${y * cell}" width="${cell - 2}" height="${cell - 2}"/>`)
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><g fill="${palette.primary}" fill-opacity="0.55">${rects.join("")}</g></svg>`
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`
}

async function loadCover(url: string | null): Promise<string | null> {
  if (!url || !url.startsWith("https://")) return null
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(4000) })
    const type = response.headers.get("content-type")?.split(";")[0].trim()
    if (!response.ok || (type !== "image/png" && type !== "image/jpeg")) return null
    const buffer = Buffer.from(await response.arrayBuffer())
    if (buffer.byteLength > 4_000_000) return null
    return `data:${type};base64,${buffer.toString("base64")}`
  } catch {
    return null
  }
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = await getUpdateBySlug(slug)
  if (!post) return new Response("Not found", { status: 404 })

  const panelWidth = 320
  const panelHeight = 534
  const cover = await loadCover(post.coverImageUrl)
  const title = post.title.length > 110 ? `${post.title.slice(0, 107).trimEnd()}…` : post.title
  const titleSize = title.length > 70 ? 50 : title.length > 40 ? 58 : 68

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: palette.background, padding: 48 }}>
        <div
          style={{
            flex: 1,
            display: "flex",
            background: palette.card,
            border: `2px solid ${palette.border}`,
            borderRadius: 28,
            overflow: "hidden",
          }}
        >
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 52 }}>
            <div style={{ display: "flex" }}>
              <div
                style={{
                  display: "flex",
                  background: palette.tint,
                  color: palette.primary,
                  borderRadius: 999,
                  padding: "8px 20px",
                  fontSize: 22,
                  letterSpacing: 3,
                  textTransform: "uppercase",
                }}
              >
                {categoryLabel(post.category)}
              </div>
            </div>
            <div style={{ display: "flex", color: palette.heading, fontSize: titleSize, lineHeight: 1.12, letterSpacing: -1.5 }}>
              {title}
            </div>
            <div style={{ display: "flex", flexDirection: "column", color: palette.muted, fontSize: 22 }}>
              <div style={{ display: "flex", color: palette.primary }}>{siteName}</div>
              <div style={{ display: "flex", marginTop: 6 }}>{`Focus & Updates · ${formatDisplayDate(post.date)}`}</div>
            </div>
          </div>
          <div style={{ width: panelWidth, display: "flex", background: palette.tint, borderLeft: `2px solid ${palette.border}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cover ?? ditherAccent(panelWidth, panelHeight)}
              width={panelWidth}
              height={panelHeight}
              alt=""
              style={{ objectFit: "cover" }}
            />
          </div>
        </div>
      </div>
    ),
    size
  )
}
