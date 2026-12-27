import { redirect } from "next/navigation"

import UpdateEditor from "@/components/admin/UpdateEditor"
import { getAdminSession } from "@/lib/admin-auth"

export default async function NewUpdatePage() {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")
  return <UpdateEditor defaultPublishedAt={new Date().toISOString()} />
}
