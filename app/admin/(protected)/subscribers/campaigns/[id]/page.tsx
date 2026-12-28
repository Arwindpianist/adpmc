import { notFound, redirect } from "next/navigation"
import { z } from "zod"

import CampaignComposer from "@/components/admin/crm/CampaignComposer"
import CampaignDetail from "@/components/admin/crm/CampaignDetail"
import { getAdminSession } from "@/lib/admin-auth"
import { BATCH_PAUSE_MS, campaignButton, getCampaign, listCampaignSends, toCampaignView } from "@/lib/email/campaigns"
import { renderEmail } from "@/lib/email/template"
import { siteUrl } from "@/lib/site-seo"

import { composerData } from "../composer-data"

export const maxDuration = 60

export default async function CampaignPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ send?: string }>
}) {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")
  const { id } = await params
  if (!z.uuid().safeParse(id).success) notFound()
  const row = await getCampaign(id)
  if (!row) notFound()
  const campaign = toCampaignView(row)

  if (campaign.status === "draft") {
    return <CampaignComposer key={campaign.id} draft={campaign} {...await composerData()} />
  }

  const [sends, button, { send }] = await Promise.all([listCampaignSends(id), campaignButton(row.linkedUpdateId), searchParams])
  const { html } = renderEmail({
    kind: "campaign",
    assetBase: "",
    subject: row.subject,
    previewText: row.previewText,
    bodyMarkdown: row.bodyMarkdown,
    button,
    unsubscribeUrl: `${siteUrl}/unsubscribe`,
  })

  return (
    <CampaignDetail
      key={campaign.id}
      initial={campaign}
      sends={sends.map((item) => ({ id: item.id, toEmail: item.toEmail, status: item.status, error: item.error }))}
      html={html}
      pauseMs={BATCH_PAUSE_MS}
      autoStart={send === "1" && (campaign.status === "paused" || campaign.status === "sending")}
    />
  )
}
