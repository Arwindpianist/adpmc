import { notFound, redirect } from "next/navigation"

import UpdateEditor from "@/components/admin/UpdateEditor"
import { getAdminSession } from "@/lib/admin-auth"
import { getAdminUpdateById } from "@/lib/updates"

export const maxDuration = 60

type PageProps = {
  params: Promise<{ id: string }>
}

export default async function EditUpdatePage({ params }: PageProps) {
  const session = await getAdminSession()
  if (!session) redirect("/admin/login")
  const { id } = await params
  const post = await getAdminUpdateById(id)
  if (!post) notFound()
  return <UpdateEditor post={post} />
}
