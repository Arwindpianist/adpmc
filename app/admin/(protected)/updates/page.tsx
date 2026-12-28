import { redirect } from "next/navigation"

import UpdatesAdminList from "@/components/admin/UpdatesAdminList"
import { getAdminSession } from "@/lib/admin-auth"
import { emailedUpdates } from "@/lib/email/campaigns"
import { getAllUpdatesForAdmin } from "@/lib/updates"

export const maxDuration = 60

export default async function AdminUpdatesPage() {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")
  const [posts, emailed] = await Promise.all([getAllUpdatesForAdmin(), emailedUpdates()])
  return <UpdatesAdminList posts={posts} emailed={emailed} />
}
