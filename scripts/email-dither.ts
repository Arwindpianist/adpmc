/**
 * Renders static email images with the same light-dither algorithm and palette
 * as components/ui/dither.tsx and components/site/site-dither.tsx.
 *
 *   node --experimental-strip-types scripts/email-dither.ts
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { deflateSync } from "node:zlib"

const OUT = "public/email"
const MAX_BYTES = 60 * 1024
const SCALE = 2
const DOT = 2
const FIELD_SCALE = 0.6
const TIME = 10

type Rgba = [number, number, number, number]
type Field = (u: number, v: number, w: number, h: number, t: number) => number

const hex = (value: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16)) as [number, number, number]

const TEAL = hex("#0f6b66")
const TEAL_HOVER = hex("#0c5753")
const CARD = hex("#fffaf3")

// One image has to work on both themes, so the site's light primary is nudged
// toward its dark-mode primary (#4eb8b0).
const DARK_TEAL = hex("#4eb8b0")
const blend = (a: number[], b: number[], k: number) => a.map((v, i) => v + (b[i] - v) * k) as [number, number, number]
const DOT_TEAL = blend(TEAL, DARK_TEAL, 0.3)
const DOT_DEEP = blend(TEAL_HOVER, DARK_TEAL, 0.25)

// SITE_DITHER_COLORS: transparent, primary 28%, primary, primary-hover.
const STOPS: Rgba[] = [
  [0, 0, 0, 0],
  [DOT_TEAL[0] * 0.28, DOT_TEAL[1] * 0.28, DOT_TEAL[2] * 0.28, 0.28],
  [...DOT_TEAL, 1],
  [...DOT_DEEP, 1],
]

const fract = (x: number) => x - Math.floor(x)
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}

function hash(x: number, y: number) {
  return fract(Math.sin(x * 127.1 + y * 311.7) * 43758.5453)
}

function noise(x: number, y: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  let fx = x - ix
  let fy = y - iy
  fx = fx * fx * (3 - 2 * fx)
  fy = fy * fy * (3 - 2 * fy)
  return mix(mix(hash(ix, iy), hash(ix + 1, iy), fx), mix(hash(ix, iy + 1), hash(ix + 1, iy + 1), fx), fy)
}

function fbm(x: number, y: number) {
  let sum = 0
  let amp = 0.5
  for (let i = 0; i < 5; i++) {
    sum += amp * noise(x, y)
    const nx = 0.8 * x - 0.6 * y
    const ny = 0.6 * x + 0.8 * y
    x = nx * 2 + 11.7
    y = ny * 2 + 11.7
    amp *= 0.5
  }
  return sum
}

const horizon: Field = (u, v, w, h, t) => {
  const px = u * w
  const py = v * h
  const r = Math.max(Math.min(w * 0.42, h * 0.8), 90)
  const dx = (px - 0.5 * w) / (1.25 * r)
  const dy = (py + 0.15 * r) / r
  const wobble = fbm(Math.atan2(dy, dx) * 1.8, t * 0.04) - 0.5
  const rim = Math.hypot(dx, dy) * (1 + 0.14 * wobble)
  const sun = Math.exp(-3.4 * Math.max(rim - 0.42, 0)) * 0.78
  const height = py / r
  const drift = (fbm(px / 320, t * 0.03) - 0.5) * 2.4
  const band = 0.5 + 0.5 * Math.sin(Math.log(1 + 7 * height) * 8 - t * 0.45 + drift)
  const haze = smoothstep(0.25, 0.95, band) * Math.exp(-1.9 * height) * 0.5
  const ground = Math.exp(-py / 22) * 0.32
  const sides = smoothstep(0, 0.2, u) * smoothstep(1, 0.8, u)
  return (sun * (1 + haze) + haze * 0.35 + ground) * sides * (1 + 0.04 * Math.sin(t * 0.4))
}

const waves: Field = (u, v, w, h, t) => {
  const qx = (u * w) / 32
  const qy = (v * h) / 32
  const warp = fbm(qx * 0.09 + t * 0.035, qy * 0.09 + t * 0.02)
  const s = 0.5 + 0.5 * Math.sin(qx * 0.9 + qy * 0.6 + warp * 5 - t * 0.4)
  return s ** 4 * (0.5 + 0.5 * v) + 0.12 * warp
}

function bayer(x: number, y: number, size = 8) {
  const cells = size * size
  let weight = cells * 0.25
  let sum = 0
  for (let level = 0; level < Math.log2(size); level++) {
    sum += weight * ((2 * (x % 2) + 3 * (y % 2)) % 4)
    x = Math.floor(x / 2)
    y = Math.floor(y / 2)
    weight *= 0.25
  }
  return (sum + 0.5) / cells
}

type Level = { w: number; h: number; data: Float32Array }

function mipmaps(base: Level): Level[] {
  const levels = [base]
  while (levels.length < 5) {
    const prev = levels[levels.length - 1]
    const w = Math.max(1, prev.w >> 1)
    const h = Math.max(1, prev.h >> 1)
    const data = new Float32Array(w * h)
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const at = (ox: number, oy: number) => prev.data[Math.min(prev.h - 1, y * 2 + oy) * prev.w + Math.min(prev.w - 1, x * 2 + ox)]
        data[y * w + x] = (at(0, 0) + at(1, 0) + at(0, 1) + at(1, 1)) / 4
      }
    }
    levels.push({ w, h, data })
  }
  return levels
}

function sample(level: Level, u: number, v: number) {
  const x = clamp(u * level.w - 0.5, 0, level.w - 1)
  const y = clamp(v * level.h - 0.5, 0, level.h - 1)
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const x1 = Math.min(level.w - 1, x0 + 1)
  const y1 = Math.min(level.h - 1, y0 + 1)
  const row = (yy: number) => mix(level.data[yy * level.w + x0], level.data[yy * level.w + x1], x - x0)
  return mix(row(y0), row(y1), y - y0)
}

function lod(levels: Level[], u: number, v: number, l: number) {
  const i = Math.floor(l)
  return mix(sample(levels[i], u, v), sample(levels[Math.min(levels.length - 1, i + 1)], u, v), l - i)
}

const LEVELS = 24

/** Quantised site palette, with a transparent ground so the band follows the cell colour. */
const DITHER_PALETTE: Rgba[] = [
  [0, 0, 0, 0],
  ...Array.from({ length: LEVELS }, (_, n): Rgba => {
    const at = ((n + 0.5) / LEVELS) * (STOPS.length - 1)
    const i = Math.min(Math.floor(at), STOPS.length - 2)
    const k = at - i
    const c = STOPS[i].map((value, ch) => mix(value, STOPS[i + 1][ch], k))
    const a = c[3]
    return [Math.round(c[0] / a), Math.round(c[1] / a), Math.round(c[2] / a), Math.round(a * 255)]
  }),
]

function renderDither(width: number, height: number, field: Field, intensity: number) {
  const cssW = width / SCALE
  const cssH = height / SCALE
  const fw = Math.max(1, Math.round(cssW * FIELD_SCALE))
  const fh = Math.max(1, Math.round(cssH * FIELD_SCALE))
  const data = new Float32Array(fw * fh)
  for (let y = 0; y < fh; y++) {
    for (let x = 0; x < fw; x++) data[y * fw + x] = clamp(field((x + 0.5) / fw, (y + 0.5) / fh, cssW, cssH, TIME))
  }
  const levels = mipmaps({ w: fw, h: fh, data })
  const dotsX = Math.ceil(cssW / DOT)
  const dotsY = Math.ceil(cssH / DOT)
  const px = DOT * SCALE
  const pixels = new Uint8Array(width * height)
  for (let cy = 0; cy < dotsY; cy++) {
    for (let cx = 0; cx < dotsX; cx++) {
      const u = (cx + 0.5) / dotsX
      const v = (cy + 0.5) / dotsY
      const base = sample(levels[0], u, v)
      const halo = lod(levels, u, v, 1) * 0.45 + lod(levels, u, v, 2.2) * 0.35 + lod(levels, u, v, 3.4) * 0.2
      let value = base + 0.55 * halo
      const over = Math.max(value - 0.85, 0)
      value = Math.min(value, 0.85) + over / (1 + 4 * over)
      value = clamp(value * intensity)
      value = Math.max(value - 0.02, 0) / 0.98
      if (value < bayer(cx, cy)) continue
      const index = 1 + Math.min(LEVELS - 1, Math.floor(value * LEVELS))
      const top = height - (cy + 1) * px
      for (let y = Math.max(0, top); y < Math.min(height, top + px); y++) {
        pixels.fill(index, y * width + cx * px, y * width + Math.min(width, (cx + 1) * px))
      }
    }
  }
  return pixels
}

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

function chunk(type: string, body: Buffer) {
  const head = Buffer.alloc(4)
  head.writeUInt32BE(body.length)
  const tagged = Buffer.concat([Buffer.from(type, "ascii"), body])
  let c = 0xffffffff
  for (const byte of tagged) c = CRC[(c ^ byte) & 0xff] ^ (c >>> 8)
  const tail = Buffer.alloc(4)
  tail.writeUInt32BE((c ^ 0xffffffff) >>> 0)
  return Buffer.concat([head, tagged, tail])
}

function encodePng(width: number, height: number, pixels: Uint8Array, palette: Rgba[]) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 3
  const raw = Buffer.alloc((width + 1) * height)
  for (let y = 0; y < height; y++) raw.set(pixels.subarray(y * width, (y + 1) * width), y * (width + 1) + 1)
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("PLTE", Buffer.from(palette.flatMap(([r, g, b]) => [r, g, b]))),
    chunk("tRNS", Buffer.from(palette.map(([, , , a]) => a))),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ])
}

/** Rasterise the site logo's SVG paths into a teal tile that reads on light and dark. */
function renderLogo(size: number) {
  const svg = readFileSync("public/logo-light.svg", "utf8")
  const polygons = [...svg.matchAll(/<path d="([^"]+)"/g)].map(([, d]) => {
    const points: [number, number][] = []
    let x = 0
    let y = 0
    for (const [, cmd, args] of d.matchAll(/([MLHVCSZ])([^MLHVCSZ]*)/g)) {
      const n = (args.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number)
      if (cmd === "M" || cmd === "L") [x, y] = n
      else if (cmd === "H") x = n[0]
      else if (cmd === "V") y = n[0]
      else if (cmd === "C") [x, y] = n.slice(4)
      else continue
      points.push([x, y])
    }
    return points
  })
  const inside = (poly: [number, number][], px: number, py: number) => {
    let hit = false
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i]
      const [xj, yj] = poly[j]
      if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) hit = !hit
    }
    return hit
  }

  const steps = 16
  const palette: Rgba[] = [[0, 0, 0, 0]]
  const lookup = new Map<string, number>()
  const colorIndex = (cover: number, mark: number) => {
    if (cover === 0) return 0
    const key = `${cover}:${mark}`
    let index = lookup.get(key)
    if (index === undefined) {
      index = palette.length
      const k = mark / steps
      palette.push([
        Math.round(mix(TEAL[0], CARD[0], k)),
        Math.round(mix(TEAL[1], CARD[1], k)),
        Math.round(mix(TEAL[2], CARD[2], k)),
        Math.round((cover / steps) * 255),
      ])
      lookup.set(key, index)
    }
    return index
  }

  const pixels = new Uint8Array(size * size)
  const radius = size * 0.24
  const inset = size * 0.22
  const glyph = size - inset * 2
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let cover = 0
      let mark = 0
      for (let s = 0; s < steps; s++) {
        const sx = x + ((s % 4) + 0.5) / 4
        const sy = y + (Math.floor(s / 4) + 0.5) / 4
        const qx = clamp(sx, radius, size - radius)
        const qy = clamp(sy, radius, size - radius)
        if (Math.hypot(sx - qx, sy - qy) > radius) continue
        cover++
        const gx = ((sx - inset) / glyph) * 1000
        const gy = ((sy - inset) / glyph) * 1000
        if (polygons.some((poly) => inside(poly, gx, gy))) mark++
      }
      pixels[y * size + x] = colorIndex(cover, cover ? Math.round((mark / cover) * steps) : 0)
    }
  }
  return { pixels, palette }
}

function write(name: string, png: Buffer) {
  if (png.length > MAX_BYTES) throw new Error(`${name} is ${png.length} bytes, over the 60 KB limit`)
  writeFileSync(`${OUT}/${name}`, png)
  console.log(`${OUT}/${name} ${(png.length / 1024).toFixed(1)} KB`)
}

mkdirSync(OUT, { recursive: true })

// Keep the left of the header clear for the logo and company name.
const header: Field = (u, v, w, h, t) => {
  const start = 0.46
  if (u < start) return 0
  const local = (u - start) / (1 - start)
  return horizon(local, v, w * (1 - start), h, t) * smoothstep(0, 0.15, local)
}

write("dither-header.png", encodePng(1200, 240, renderDither(1200, 240, header, 0.75), DITHER_PALETTE))
write("dither-footer.png", encodePng(1200, 48, renderDither(1200, 48, waves, 0.7), DITHER_PALETTE))
const logo = renderLogo(64)
write("logo.png", encodePng(64, 64, logo.pixels, logo.palette))

/** Bake the /newsletter social card around one static horizon frame. */
async function writeNewsletterOg() {
  const { createElement: h } = await import("react")
  const { ImageResponse } = await import("next/og.js")
  const dataUrl = (png: Buffer) => `data:image/png;base64,${png.toString("base64")}`
  const panelW = 400
  const panelH = 530
  // Scale the field up so the horizon fills this tall panel.
  const tall: Field = (u, v, w, h, t) => Math.max(horizon(u, v * 0.75, w * 2.4, h * 2.4, t), waves(u, v, w * 2, h * 2, t) * 0.35)
  const frame = encodePng(panelW, panelH, renderDither(panelW, panelH, tall, 0.9), DITHER_PALETTE)
  const mark = renderLogo(96)
  const box = (style: Record<string, string | number>, ...children: unknown[]) =>
    h("div", { style: { display: "flex", ...style } }, ...(children as never[]))

  const card = box(
    { width: "100%", height: "100%", background: "#f6f1e8", padding: 48 },
    box(
      { flex: 1, background: "#fffaf3", border: "2px solid #e3dccf", borderRadius: 28, overflow: "hidden" },
      box(
        { flex: 1, flexDirection: "column", justifyContent: "space-between", padding: 52 },
        box(
          { alignItems: "center" },
          h("img", { src: dataUrl(encodePng(96, 96, mark.pixels, mark.palette)), width: 48, height: 48 }),
          box({ marginLeft: 16, color: "#0f6b66", fontSize: 22, letterSpacing: 3, textTransform: "uppercase" }, "Newsletter")
        ),
        box(
          { flexDirection: "column" },
          box({ color: "#1c1915", fontSize: 64, lineHeight: 1.1, letterSpacing: -1.5 }, "Join the Go Local newsletter"),
          box({ marginTop: 20, color: "#5c564e", fontSize: 26, lineHeight: 1.35 }, "Office servers, storage and AI, explained plainly.")
        ),
        box({ color: "#0f6b66", fontSize: 22 }, "arwindpianist.com/newsletter")
      ),
      box(
        { width: panelW, background: "#e4ece4", borderLeft: "2px solid #e3dccf" },
        h("img", { src: dataUrl(frame), width: panelW, height: panelH })
      )
    )
  )
  const response = new ImageResponse(card, { width: 1200, height: 630 })
  const png = Buffer.from(await response.arrayBuffer())
  mkdirSync("public/og", { recursive: true })
  writeFileSync("public/og/newsletter.png", png)
  console.log(`public/og/newsletter.png ${(png.length / 1024).toFixed(1)} KB`)
}

await writeNewsletterOg()
