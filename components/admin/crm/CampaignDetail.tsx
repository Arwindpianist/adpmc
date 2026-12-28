"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"

import { retryCampaignAction } from "@/app/admin/crm-actions"
import { useCampaignRunner } from "@/components/admin/crm/CampaignRunner"
import { EmailPreview, Pill } from "@/components/admin/crm/ui"
import { useToast } from "@/components/admin/ToastProvider"
import { Button } from "@/components/ui/button"
import {
  audienceLabel,
  campaignName,
  campaignStatusLabel,
  campaignTone,
  pauseMessage,
  SEND_STATUS_LABELS,
  type CampaignView,
  type SendStatus,
} from "@/lib/email/shared"
import { formatDisplayDate } from "@/lib/format"

export type SendView = { id: string; toEmail: string; status: SendStatus; error: string | null }

export default function CampaignDetail({
  initial,
  sends,
  html,
  autoStart,
  embedded = false,
}: {
  initial: CampaignView
  sends: SendView[]
  html: string
  autoStart: boolean
  embedded?: boolean
}) {
  const toast = useToast()
  const { runs, start, pause, watch } = useCampaignRunner()
  const run = runs[initial.id]
  const running = run?.running ?? false
  const elsewhere = run?.elsewhere ?? false
  const [retryError, setRetryError] = useState("")
  const [seenInitial, setSeenInitial] = useState(initial)
  const [preferInitial, setPreferInitial] = useState(!embedded && !running && !elsewhere)

  if (seenInitial !== initial) {
    setSeenInitial(initial)
    setPreferInitial(!running && !elsewhere)
  }
  if (preferInitial && (running || elsewhere)) setPreferInitial(false)

  const campaign = run && !preferInitial ? run.campaign : initial
  const error = retryError || run?.error || ""

  const autoStarted = useRef(false)
  useEffect(() => {
    if (!autoStart || autoStarted.current) return
    const timer = window.setTimeout(() => {
      autoStarted.current = true
      if (!embedded) window.history.replaceState(null, "", window.location.pathname)
      if (initial.status === "sending") watch(initial)
      else start(initial)
    }, 0)
    return () => window.clearTimeout(timer)
  }, [autoStart, embedded, initial, start, watch])

  useEffect(() => {
    if (initial.status === "sending" && !running && !elsewhere && (!run || preferInitial)) watch(initial)
  }, [elsewhere, initial, preferInitial, run, running, watch])

  async function retry() {
    setRetryError("")
    try {
      const result = await retryCampaignAction(initial.id)
      if (!result.ok || !result.campaign) {
        setRetryError(result.message)
        return
      }
      toast(result.message)
      start(result.campaign)
    } catch {
      setRetryError("Could not retry. Please try again.")
    }
  }

  const processed = campaign.sentCount + campaign.failedCount + campaign.dryRunCount
  const total = Math.max(campaign.recipientCount, processed)
  const percent = total ? Math.round((processed / total) * 100) : 0
  const unfinished = campaign.status === "sending" || campaign.status === "paused"
  const shown: CampaignView =
    !running && !elsewhere && campaign.status === "sending" ? { ...campaign, status: "paused", pauseReason: "interrupted" } : campaign
  const Heading = embedded ? "h3" : "h1"

  return (
    <div className="space-y-6">
      <div>
        <Link
          href={embedded ? `/admin/subscribers/campaigns/${campaign.id}` : "/admin/subscribers/campaigns"}
          className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4"
        >
          {embedded ? "Open campaign page" : "Back to campaigns"}
        </Link>
        <Heading className={embedded ? "card-title mt-2 break-words" : "section-title mt-2 break-words"}>{campaignName(campaign)}</Heading>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Pill tone={campaignTone(shown)}>{campaignStatusLabel(shown)}</Pill>
          <span>{audienceLabel(campaign.audience)}</span>
          <span aria-hidden>·</span>
          <time dateTime={campaign.sentAt ?? campaign.createdAt}>{formatDisplayDate(campaign.sentAt ?? campaign.createdAt)}</time>
        </div>
      </div>

      <section className="surface-card space-y-4 p-5 md:p-6" aria-labelledby="progress-heading">
        <h2 id="progress-heading" className="card-title">
          Delivery
        </h2>
        <div
          role="progressbar"
          aria-label="Sending progress"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={processed}
          className="h-2.5 overflow-hidden rounded-full bg-secondary"
        >
          <div className="h-full bg-primary transition-[width] motion-reduce:transition-none" style={{ width: `${percent}%` }} />
        </div>
        <div aria-live="polite" className="space-y-1 text-sm text-foreground">
          <p>
            {processed} of {total} processed
          </p>
          <p>
            {campaign.sentCount} sent · {campaign.failedCount} failed
            {campaign.dryRunCount > 0 ? ` · ${campaign.dryRunCount} dry run` : ""}
          </p>
          {elsewhere ? <p className="font-medium text-heading">Sending in another tab</p> : null}
          {shown.status === "paused" ? <p className="font-medium text-heading">{pauseMessage(shown.pauseReason)}</p> : null}
        </div>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          {elsewhere ? null : running ? (
            <Button type="button" variant="secondary" onClick={() => pause(initial.id)}>
              Pause
            </Button>
          ) : unfinished ? (
            <Button
              type="button"
              onClick={() => {
                setRetryError("")
                start(campaign)
              }}
            >
              Resume
            </Button>
          ) : null}
          {!running && !elsewhere && !unfinished && campaign.failedCount > 0 ? (
            <Button type="button" variant="secondary" onClick={() => void retry()}>
              Retry failed
            </Button>
          ) : null}
        </div>
      </section>

      {embedded ? null : (
        <section className="surface-card space-y-4 p-5 md:p-6" aria-labelledby="sent-content-heading">
          <h2 id="sent-content-heading" className="card-title">
            Content
          </h2>
          {campaign.previewText ? <p className="text-sm text-muted-foreground">Preview text: {campaign.previewText}</p> : null}
          <EmailPreview html={html} title="Campaign content" />
        </section>
      )}

      {sends.length > 0 ? (
        <section className="surface-card space-y-4 p-5 md:p-6" aria-labelledby="recipients-heading">
          <h2 id="recipients-heading" className="card-title">
            Recipients
          </h2>
          <ul className="divide-y divide-border">
            {sends.map((send) => (
              <li key={send.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <span className="break-all text-heading">{send.toEmail}</span>
                <Pill tone={send.status === "failed" ? "red" : send.status === "sent" ? "green" : "teal"}>{SEND_STATUS_LABELS[send.status]}</Pill>
                {send.error ? <span className="w-full break-words text-muted-foreground">{send.error}</span> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  )
}
