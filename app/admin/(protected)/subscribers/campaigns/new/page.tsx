import { redirect } from "next/navigation"

import CampaignComposer from "@/components/admin/crm/CampaignComposer"
import { getAdminSession } from "@/lib/admin-auth"

import { composerData } from "../composer-data"

export default async function NewCampaignPage() {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")
  return <CampaignComposer {...await composerData()} />
}
