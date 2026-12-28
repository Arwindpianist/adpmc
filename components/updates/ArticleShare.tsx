"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { Check, Link2, Linkedin, MessageCircle, Share2 } from "lucide-react"

import { cn } from "@/lib/utils"

const mobileQuery = "(max-width: 767px)"

function subscribeMobile(onChange: () => void) {
  const media = window.matchMedia(mobileQuery)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

function canNativeShare() {
  return typeof navigator.share === "function" && window.matchMedia(mobileQuery).matches
}

async function copyText(value: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(value)
      return true
    }
  } catch {
    // Fall through to the legacy copy path.
  }
  const field = document.createElement("textarea")
  field.value = value
  field.setAttribute("readonly", "")
  field.style.position = "fixed"
  field.style.opacity = "0"
  document.body.appendChild(field)
  const previous = document.activeElement as HTMLElement | null
  field.select()
  let copied = false
  try {
    copied = document.execCommand("copy")
  } catch {
    copied = false
  }
  field.remove()
  previous?.focus({ preventScroll: true })
  return copied
}

const controlClass =
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-full border border-border bg-card text-sm font-medium text-heading transition-colors hover:border-primary/50 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-card"

export default function ArticleShare({
  url,
  title,
  compact = false,
  className,
}: {
  url: string
  title: string
  compact?: boolean
  className?: string
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")
  const timer = useRef<number | undefined>(undefined)
  const nativeShare = useSyncExternalStore(subscribeMobile, canNativeShare, () => false)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  async function onCopy() {
    const copied = await copyText(url)
    setStatus(copied ? "copied" : "failed")
    window.clearTimeout(timer.current)
    if (copied) timer.current = window.setTimeout(() => setStatus("idle"), 2500)
  }

  async function onNativeShare() {
    try {
      await navigator.share({ title, url })
    } catch (error) {
      if ((error as Error)?.name !== "AbortError") await onCopy()
    }
  }

  const encodedUrl = encodeURIComponent(url)
  const itemClass = cn(controlClass, compact ? "px-0" : "px-4")
  const labelClass = compact ? "sr-only" : undefined

  return (
    <div className={className} role="group" aria-label="Share this update">
      <p className="text-sm font-semibold text-heading">Share this update</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {nativeShare ? (
          <button type="button" className={cn(controlClass, "px-4")} onClick={() => void onNativeShare()}>
            <Share2 size={16} aria-hidden />
            Share
          </button>
        ) : null}
        <button
          type="button"
          className={itemClass}
          title={compact ? "Copy link" : undefined}
          onClick={() => void onCopy()}
        >
          {status === "copied" ? <Check size={16} aria-hidden /> : <Link2 size={16} aria-hidden />}
          <span className={labelClass}>Copy link</span>
        </button>
        <a
          className={itemClass}
          href={`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on WhatsApp (opens in a new tab)"
          title={compact ? "WhatsApp" : undefined}
        >
          <MessageCircle size={16} aria-hidden />
          <span aria-hidden className={labelClass}>
            WhatsApp
          </span>
        </a>
        <a
          className={itemClass}
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on LinkedIn (opens in a new tab)"
          title={compact ? "LinkedIn" : undefined}
        >
          <Linkedin size={16} aria-hidden />
          <span aria-hidden className={labelClass}>
            LinkedIn
          </span>
        </a>
      </div>
      <p aria-live="polite" role="status" className={cn("text-sm text-primary", status !== "idle" && "mt-2")}>
        {status === "copied" ? "Link copied" : status === "failed" ? "Copy this link:" : ""}
      </p>
      {status === "failed" ? (
        <input
          readOnly
          value={url}
          aria-label="Link to this update"
          onFocus={(event) => event.currentTarget.select()}
          className="mt-2 min-h-11 w-full rounded-lg border border-border bg-background px-3 text-sm text-heading"
        />
      ) : null}
    </div>
  )
}
