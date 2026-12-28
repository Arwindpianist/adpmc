import { redirect } from "next/navigation"

import CampaignList from "@/components/admin/crm/CampaignList"
import { getAdminSession } from "@/lib/admin-auth"
import { listCampaigns, toCampaignView } from "@/lib/email/campaigns"

export default async function CampaignsPage() {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")
  const now = new Date()
  const rows = await listCampaigns()
  return <CampaignList campaigns={rows.map((row) => toCampaignView(row, now))} />
}
