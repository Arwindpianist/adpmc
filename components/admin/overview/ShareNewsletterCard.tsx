"use client"

import { useMemo, useState } from "react"
import { Copy, Download, Share2 } from "lucide-react"
import QRCode from "qrcode"

import { labelClass, selectClass } from "@/components/admin/crm/ui"
import { useToast } from "@/components/admin/ToastProvider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { sanitizeRef } from "@/lib/email/shared"
import { siteUrl } from "@/lib/site-seo"

const REFS = ["linkedin", "whatsapp", "email-signature", "qr", "event"] as const
const TEAL = "#0f6b66"
const CREAM = "#f6f1e8"
const QUIET = 4

function qrSvg(value: string): string {
  const { modules } = QRCode.create(value, { errorCorrectionLevel: "Q" })
  const size = modules.size
  const total = size + QUIET * 2
  const finder = (row: number, col: number) => (row < 7 && col < 7) || (row < 7 && col >= size - 7) || (row >= size - 7 && col < 7)
  const dots: string[] = []
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (!modules.get(row, col) || finder(row, col)) continue
      dots.push(`<circle cx="${col + QUIET + 0.5}" cy="${row + QUIET + 0.5}" r="0.46"/>`)
    }
  }
  const eyes = [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ].map(([x, y]) => {
    const ox = x + QUIET
    const oy = y + QUIET
    return `<rect x="${ox + 0.5}" y="${oy + 0.5}" width="6" height="6" rx="1.4" fill="none" stroke="${TEAL}" stroke-width="1"/><rect x="${ox + 2}" y="${oy + 2}" width="3" height="3" rx="0.8"/>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="1024" height="1024"><rect width="${total}" height="${total}" fill="${CREAM}"/><g fill="${TEAL}">${dots.join("")}${eyes.join("")}</g></svg>`
}

function save(href: string, filename: string) {
  const anchor = document.createElement("a")
  anchor.href = href
  anchor.download = filename
  anchor.click()
}

export default function ShareNewsletterCard() {
  const toast = useToast()
  const [choice, setChoice] = useState("none")
  const [custom, setCustom] = useState("")
  const ref = choice === "none" ? null : choice === "custom" ? sanitizeRef(custom) : choice
  const url = `${siteUrl}/newsletter${ref ? `?ref=${ref}` : ""}`
  const svg = useMemo(() => qrSvg(url), [url])
  const src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  const filename = `newsletter-qr${ref ? `-${ref}` : ""}`

  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      toast("Newsletter link copied.")
    } catch {
      toast("Could not copy. Select the link and copy it manually.")
    }
  }

  function downloadSvg() {
    const href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }))
    save(href, `${filename}.svg`)
    window.setTimeout(() => URL.revokeObjectURL(href), 1000)
  }

  function downloadPng() {
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement("canvas")
      canvas.width = 1024
      canvas.height = 1024
      canvas.getContext("2d")?.drawImage(image, 0, 0, 1024, 1024)
      save(canvas.toDataURL("image/png"), `${filename}.png`)
    }
    image.onerror = () => toast("Could not create the PNG. Try the SVG instead.")
    image.src = src
  }

  return (
    <section aria-labelledby="share-newsletter-heading" className="surface-card grid gap-6 p-5 md:grid-cols-[minmax(0,1fr)_auto] md:p-6">
      <div className="min-w-0 space-y-4">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Share2 size={18} aria-hidden />
          </span>
          <div>
            <h3 id="share-newsletter-heading" className="card-title">
              Share newsletter link
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">Tag the link with a ref to see where signups come from.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="share-ref" className={labelClass}>
              Ref
            </label>
            <select id="share-ref" className={selectClass} value={choice} onChange={(event) => setChoice(event.target.value)}>
              <option value="none">None</option>
              {REFS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
              <option value="custom">Custom</option>
            </select>
          </div>
          {choice === "custom" ? (
            <div>
              <label htmlFor="share-custom-ref" className={labelClass}>
                Custom ref
              </label>
              <Input
                id="share-custom-ref"
                value={custom}
                onChange={(event) => setCustom(event.target.value)}
                maxLength={32}
                placeholder="e.g. meetup"
                aria-describedby="share-custom-hint"
              />
              <p id="share-custom-hint" className="mt-1.5 text-xs text-muted-foreground">
                Lowercase letters, numbers and hyphens, up to 32.
              </p>
            </div>
          ) : null}
        </div>
        <div>
          <label htmlFor="share-url" className={labelClass}>
            Link
          </label>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input id="share-url" value={url} readOnly onFocus={(event) => event.currentTarget.select()} className="min-w-0 flex-1" />
            <Button type="button" onClick={() => void copy()}>
              <Copy aria-hidden />
              Copy
            </Button>
          </div>
        </div>
      </div>
      <div className="flex flex-col items-center gap-3">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} width={192} height={192} alt={`QR code for ${url}`} className="h-48 w-48 rounded-[12px] border border-border" />
        <div className="flex flex-wrap justify-center gap-2">
          <Button type="button" size="sm" variant="secondary" onClick={downloadPng} aria-label="Download QR code as PNG">
            <Download aria-hidden />
            PNG
          </Button>
          <Button type="button" size="sm" variant="secondary" onClick={downloadSvg} aria-label="Download QR code as SVG">
            <Download aria-hidden />
            SVG
          </Button>
        </div>
      </div>
    </section>
  )
}
