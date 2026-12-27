"use server"

import { eq } from "drizzle-orm"
import { redirect } from "next/navigation"

import {
  clearAdminSession,
  clearLoginFailures,
  getAdminSession,
  getLoginLockoutMinutes,
  getRequestIp,
  recordLoginFailure,
  setAdminSession,
  verifyAdminCredentials,
} from "@/lib/admin-auth"
import { db } from "@/lib/db"
import { slugRedirects, updates } from "@/lib/db/schema"
import { parseMytInputValue, toMytInputValue } from "@/lib/format"
import { revalidateUpdateSurfaces } from "@/lib/revalidate-updates"
import { getAdminUpdateById, slugIsTaken } from "@/lib/updates"
import { formDataToUpdateInput, updateFormSchema } from "@/lib/update-validation"

export type ActionState = {
  ok: boolean
  message: string
  fieldErrors?: Record<string, string[] | undefined>
  slug?: string
  publishedAt?: string
}

async function requireAdminAction() {
  const session = await getAdminSession()
  if (!session) {
    throw new Error("Unauthorized")
  }
  return session
}

function emptyToNull(value: string): string | null {
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const ip = await getRequestIp()
  const lockoutMinutes = await getLoginLockoutMinutes(ip)
  if (lockoutMinutes > 0) {
    const unit = lockoutMinutes === 1 ? "minute" : "minutes"
    return { ok: false, message: `Too many attempts. Try again in ${lockoutMinutes} ${unit}.` }
  }

  const email = String(formData.get("email") ?? "")
  const password = String(formData.get("password") ?? "")
  const valid = await verifyAdminCredentials(email, password)
  if (!valid) {
    await recordLoginFailure(ip)
    return { ok: false, message: "Invalid email or password." }
  }

  await clearLoginFailures(ip)
  await setAdminSession(email.trim())
  redirect("/admin")
}

export async function logoutAction() {
  await clearAdminSession()
  redirect("/admin/login")
}

export async function saveUpdateAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdminAction()
  const id = String(formData.get("id") ?? "")
  const intent = String(formData.get("intent") ?? "save")
  const parsed = updateFormSchema.safeParse(formDataToUpdateInput(formData))
  if (!parsed.success) {
    return {
      ok: false,
      message: "Check the highlighted fields and try again.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    }
  }

  const input = parsed.data
  if (await slugIsTaken(input.slug, id || undefined)) {
    return {
      ok: false,
      message: "That slug is already used by another update or an old URL.",
      fieldErrors: { slug: ["Choose a different slug."] },
    }
  }

  const publishedAt = parseMytInputValue(input.publishedAt)
  const now = new Date()
  const keyPoints = input.keyPoints.length > 0 ? input.keyPoints : null

  if (!id) {
    const [created] = await db
      .insert(updates)
      .values({
        slug: input.slug,
        title: input.title,
        category: input.category,
        summary: input.summary,
        body: input.body,
        keyPoints,
        ctaLabel: emptyToNull(input.ctaLabel),
        ctaUrl: emptyToNull(input.ctaUrl),
        coverImageUrl: emptyToNull(input.coverImageUrl),
        status: input.status,
        publishedAt,
        createdAt: now,
        updatedAt: now,
        lastMajorUpdateAt: null,
      })
      .returning({ id: updates.id, slug: updates.slug })

    revalidateUpdateSurfaces([created.slug])
    if (intent === "view") redirect(`/updates/${created.slug}`)
    redirect(`/admin/updates/${created.id}`)
  }

  const existing = await getAdminUpdateById(id)
  if (!existing) {
    return { ok: false, message: "That update could not be found." }
  }

  const reactivating = existing.status === "inactive" && input.status === "active"
  // The form only carries minutes, so keep the stored instant when that minute is unchanged.
  const unchanged = toMytInputValue(existing.publishedAt) === toMytInputValue(publishedAt)
  const nextPublishedAt = reactivating ? now : unchanged ? new Date(existing.publishedAt) : publishedAt
  const nextLastMajor = input.markAsUpdated ? now : existing.lastMajorUpdateAt ? new Date(existing.lastMajorUpdateAt) : null

  if (existing.slug !== input.slug) {
    await db.insert(slugRedirects).values({ oldSlug: existing.slug, updateId: id }).onConflictDoNothing()
    await db.delete(slugRedirects).where(eq(slugRedirects.oldSlug, input.slug))
  }

  await db
    .update(updates)
    .set({
      slug: input.slug,
      title: input.title,
      category: input.category,
      summary: input.summary,
      body: input.body,
      keyPoints,
      ctaLabel: emptyToNull(input.ctaLabel),
      ctaUrl: emptyToNull(input.ctaUrl),
      coverImageUrl: emptyToNull(input.coverImageUrl),
      status: input.status,
      publishedAt: nextPublishedAt,
      updatedAt: now,
      lastMajorUpdateAt: nextLastMajor,
    })
    .where(eq(updates.id, id))

  revalidateUpdateSurfaces([existing.slug, input.slug])
  if (intent === "view") redirect(`/updates/${input.slug}`)
  return { ok: true, message: "Update saved.", slug: input.slug, publishedAt: nextPublishedAt.toISOString() }
}

export async function toggleUpdateStatusAction(id: string, nextStatus: "active" | "inactive") {
  await requireAdminAction()
  const existing = await getAdminUpdateById(id)
  if (!existing) return { ok: false, message: "That update could not be found." }
  if (nextStatus !== "active" && nextStatus !== "inactive") return { ok: false, message: "Choose Active or Inactive." }

  const now = new Date()
  await db
    .update(updates)
    .set({
      status: nextStatus,
      publishedAt: existing.status === "inactive" && nextStatus === "active" ? now : new Date(existing.publishedAt),
      updatedAt: now,
    })
    .where(eq(updates.id, id))

  revalidateUpdateSurfaces([existing.slug])
  return { ok: true, message: nextStatus === "active" ? "Update is now active." : "Update is now inactive." }
}

export async function deleteUpdateAction(id: string) {
  await requireAdminAction()
  const existing = await getAdminUpdateById(id)
  if (!existing) return { ok: false, message: "That update could not be found." }
  await db.delete(updates).where(eq(updates.id, id))
  revalidateUpdateSurfaces([existing.slug])
  return { ok: true, message: "Update deleted." }
}
