import { redirect } from "next/navigation"

import SubscribersAdmin from "@/components/admin/crm/SubscribersAdmin"
import { getAdminSession } from "@/lib/admin-auth"
import { listSubscribers, toSubscriberView } from "@/lib/email/subscribers"

export default async function SubscribersPage() {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")
  const rows = await listSubscribers()
  return <SubscribersAdmin subscribers={rows.map(toSubscriberView)} />
}
