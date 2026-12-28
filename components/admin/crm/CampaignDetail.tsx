"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { pauseCampaignAction, processCampaignBatchAction, retryCampaignAction } from "@/app/admin/crm-actions"
import { EmailPreview, Pill } from "@/components/admin/crm/ui"
import { useToast } from "@/components/admin/ToastProvider"
import { Button } from "@/components/ui/button"
import {
  audienceLabel,
  campaignStatusLabel,
  pauseMessage,
  SEND_STATUS_LABELS,
  type CampaignView,
  type SendStatus,
} from "@/lib/email/shared"
import { formatDisplayDate } from "@/lib/format"

export type SendView = { id: string; toEmail: string; status: SendStatus; error: string | null }

export function campaignTone(campaign: CampaignView) {
  if (campaign.status === "failed") return "red" as const
  if (campaign.status === "sent" && campaign.sentCount > 0) return "green" as const
  if (campaign.status === "draft") return "muted" as const
  return "teal" as const
}

export default function CampaignDetail({
  initial,
  sends,
  html,
  pauseMs,
  autoStart,
}: {
  initial: CampaignView
  sends: SendView[]
  html: string
  pauseMs: number
  autoStart: boolean
}) {
  const router = useRouter()
  const toast = useToast()
  const [campaign, setCampaign] = useState(initial)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState("")
  const active = useRef(false)
  const stopRequested = useRef(false)
  const mounted = useRef(true)

  const run = useCallback(async () => {
    if (active.current) return
    active.current = true
    stopRequested.current = false
    setRunning(true)
    setError("")
    setCampaign((current) => ({ ...current, status: "sending", pauseReason: null }))
    try {
      while (mounted.current && !stopRequested.current) {
        const result = await processCampaignBatchAction(initial.id)
        if (!result) throw new Error("Campaign not found.")
        if (!mounted.current) return
        setCampaign(result.campaign)
        if (result.done) break
        if (stopRequested.current) break
        await new Promise((resolve) => window.setTimeout(resolve, pauseMs))
      }
      if (stopRequested.current && mounted.current) {
        await pauseCampaignAction(initial.id)
        setCampaign((current) => (current.status === "sending" ? { ...current, status: "paused", pauseReason: "interrupted" } : current))
      }
    } catch {
      if (mounted.current) {
        setError("Sending stopped unexpectedly. Resume to continue.")
        setCampaign((current) => ({ ...current, status: "paused", pauseReason: "interrupted" }))
      }
    } finally {
      active.current = false
      if (mounted.current) {
        setRunning(false)
        router.refresh()
      }
    }
  }, [initial.id, pauseMs, router])

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const autoStarted = useRef(false)
  useEffect(() => {
    if (!autoStart || autoStarted.current) return
    const timer = window.setTimeout(() => {
      autoStarted.current = true
      window.history.replaceState(null, "", window.location.pathname)
      void run()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [autoStart, run])

  async function retry() {
    setError("")
    try {
      const result = await retryCampaignAction(initial.id)
      if (!result.ok || !result.campaign) {
        setError(result.message)
        return
      }
      toast(result.message)
      setCampaign(result.campaign)
      void run()
    } catch {
      setError("Could not retry. Please try again.")
    }
  }

  const processed = campaign.sentCount + campaign.failedCount + campaign.dryRunCount
  const total = Math.max(campaign.recipientCount, processed)
  const percent = total ? Math.round((processed / total) * 100) : 0
  const unfinished = campaign.status === "sending" || campaign.status === "paused"
  const shown: CampaignView = !running && campaign.status === "sending" ? { ...campaign, status: "paused", pauseReason: "interrupted" } : campaign

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/subscribers/campaigns" className="inline-flex min-h-11 items-center text-sm text-primary underline underline-offset-4">
          Back to campaigns
        </Link>
        <h1 className="section-title mt-2 break-words">{campaign.subject}</h1>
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
          {shown.status === "paused" ? <p className="font-medium text-heading">{pauseMessage(shown.pauseReason)}</p> : null}
        </div>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <div className="flex flex-wrap gap-3">
          {running ? (
            <Button type="button" variant="secondary" onClick={() => (stopRequested.current = true)}>
              Pause
            </Button>
          ) : unfinished ? (
            <Button type="button" onClick={() => void run()}>
              Resume
            </Button>
          ) : null}
          {!running && !unfinished && campaign.failedCount > 0 ? (
            <Button type="button" variant="secondary" onClick={() => void retry()}>
              Retry failed
            </Button>
          ) : null}
        </div>
      </section>

      <section className="surface-card space-y-4 p-5 md:p-6" aria-labelledby="sent-content-heading">
        <h2 id="sent-content-heading" className="card-title">
          Content
        </h2>
        {campaign.previewText ? <p className="text-sm text-muted-foreground">Preview text: {campaign.previewText}</p> : null}
        <EmailPreview html={html} title="Campaign content" />
      </section>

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
