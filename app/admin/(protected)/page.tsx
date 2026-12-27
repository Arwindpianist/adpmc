import UpdatesAdminList from "@/components/admin/UpdatesAdminList"
import { getAdminSession } from "@/lib/admin-auth"
import { getAllUpdatesForAdmin } from "@/lib/updates"
import { redirect } from "next/navigation"

export default async function AdminUpdatesPage() {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")
  const posts = await getAllUpdatesForAdmin()
  return <UpdatesAdminList posts={posts} />
}
