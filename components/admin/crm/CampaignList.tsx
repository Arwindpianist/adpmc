"use client"

import { useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

import { deleteCampaignDraftAction } from "@/app/admin/crm-actions"
import { campaignTone } from "@/components/admin/crm/CampaignDetail"
import { CrmDialog, Pill } from "@/components/admin/crm/ui"
import { useToast } from "@/components/admin/ToastProvider"
import { Button } from "@/components/ui/button"
import { audienceLabel, campaignStatusLabel, pauseMessage, type CampaignView } from "@/lib/email/shared"
import { formatDisplayDate } from "@/lib/format"

export default function CampaignList({ campaigns }: { campaigns: CampaignView[] }) {
  const router = useRouter()
  const toast = useToast()
  const [deleting, setDeleting] = useState<CampaignView | null>(null)
  const [pending, startTransition] = useTransition()

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="section-kicker">Campaigns</p>
          <h1 className="section-title mt-2">Email campaigns</h1>
        </div>
        <Button asChild>
          <Link href="/admin/subscribers/campaigns/new">New email</Link>
        </Button>
      </div>

      {campaigns.length === 0 ? (
        <div className="surface-card p-8 text-center">
          <h2 className="card-title">No campaigns yet</h2>
          <p className="mt-3 text-sm text-muted-foreground">Compose your first email to subscribers.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {campaigns.map((campaign) => {
            const href = `/admin/subscribers/campaigns/${campaign.id}`
            const paused = campaign.status === "paused"
            return (
              <li key={campaign.id} className="surface-card flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="break-words text-base font-semibold text-heading">{campaign.subject}</h2>
                    <Pill tone={campaignTone(campaign)}>{campaignStatusLabel(campaign)}</Pill>
                  </div>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {audienceLabel(campaign.audience)} ·{" "}
                    <time dateTime={campaign.sentAt ?? campaign.createdAt}>{formatDisplayDate(campaign.sentAt ?? campaign.createdAt)}</time>
                  </p>
                  {campaign.status !== "draft" ? (
                    <p className="mt-1 text-sm text-foreground">
                      {campaign.sentCount} sent · {campaign.failedCount} failed
                      {campaign.dryRunCount > 0 ? ` · ${campaign.dryRunCount} dry run` : ""}
                    </p>
                  ) : null}
                  {paused ? <p className="mt-1 text-sm font-medium text-heading">{pauseMessage(campaign.pauseReason)}</p> : null}
                </div>
                <div className="flex flex-wrap gap-2">
                  {paused ? (
                    <Button asChild size="sm">
                      <Link href={`${href}?send=1`} prefetch={false} aria-label={`Resume ${campaign.subject}`}>
                        Resume
                      </Link>
                    </Button>
                  ) : null}
                  <Button asChild size="sm" variant="secondary">
                    <Link href={href} aria-label={`${campaign.status === "draft" ? "Edit" : "View"} ${campaign.subject}`}>
                      {campaign.status === "draft" ? "Edit" : "View"}
                    </Link>
                  </Button>
                  {campaign.status === "draft" ? (
                    <Button type="button" size="sm" variant="ghost" aria-label={`Delete draft ${campaign.subject}`} onClick={() => setDeleting(campaign)}>
                      Delete draft
                    </Button>
                  ) : null}
                </div>
              </li>
            )
          })}
        </ul>
      )}

      <CrmDialog open={deleting !== null} onClose={() => setDeleting(null)} title="Delete this draft?" description={deleting?.subject}>
        <div className="flex flex-wrap gap-3">
          <Button
            type="button"
            variant="destructive"
            disabled={pending}
            onClick={() =>
              deleting &&
              startTransition(async () => {
                const result = await deleteCampaignDraftAction(deleting.id)
                toast(result.message)
                setDeleting(null)
                router.refresh()
              })
            }
          >
            Delete draft
          </Button>
          <Button type="button" variant="secondary" onClick={() => setDeleting(null)}>
            Cancel
          </Button>
        </div>
      </CrmDialog>
    </div>
  )
}
