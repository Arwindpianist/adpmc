import { z } from "zod"

import { parseMytInputValue } from "@/lib/format"

const optionalUrl = z
  .string()
  .trim()
  .refine((value) => value === "" || value.startsWith("/") || /^https?:\/\//i.test(value), {
    message: "Use a site path starting with / or a full http(s) URL.",
  })

export const updateFormSchema = z
  .object({
    title: z.string().trim().min(3, "Add a title with at least 3 characters.").max(160, "Keep the title under 160 characters."),
    slug: z
      .string()
      .trim()
      .min(3, "Add a slug with at least 3 characters.")
      .max(80, "Keep the slug under 80 characters.")
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers, and hyphens only."),
    category: z.enum(["focus", "notes", "offerings"], { message: "Choose Focus, Notes, or Offerings." }),
    summary: z
      .string()
      .trim()
      .min(20, "Write a summary of at least 20 characters.")
      .max(240, "Keep the summary to 240 characters or fewer."),
    body: z.string().trim().min(20, "Write the article body in Markdown."),
    keyPoints: z.array(z.string().trim().min(1)).max(12, "Use 12 key points or fewer."),
    ctaLabel: z.string().trim().max(60, "Keep the call-to-action label under 60 characters."),
    ctaUrl: optionalUrl,
    coverImageUrl: z
      .string()
      .trim()
      .refine((value) => value === "" || /^https?:\/\//i.test(value), {
        message: "Use a full http(s) image URL.",
      }),
    status: z.enum(["active", "inactive"]),
    publishedAt: z.string().trim().min(1, "Choose a publish date."),
    markAsUpdated: z.boolean().optional(),
  })
  .superRefine((value, ctx) => {
    const hasLabel = value.ctaLabel.length > 0
    const hasUrl = value.ctaUrl.length > 0
    if (hasLabel !== hasUrl) {
      ctx.addIssue({
        code: "custom",
        path: hasLabel ? ["ctaUrl"] : ["ctaLabel"],
        message: "Add both a call-to-action label and URL, or leave both empty.",
      })
    }
    const published = parseMytInputValue(value.publishedAt)
    if (Number.isNaN(published.getTime())) {
      ctx.addIssue({
        code: "custom",
        path: ["publishedAt"],
        message: "Choose a valid publish date.",
      })
    }
  })

export type UpdateFormInput = z.infer<typeof updateFormSchema>

export function formDataToUpdateInput(formData: FormData): UpdateFormInput {
  const keyPoints = formData
    .getAll("keyPoints")
    .map((value) => String(value).trim())
    .filter(Boolean)

  return {
    title: String(formData.get("title") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    category: String(formData.get("category") ?? "notes") as UpdateFormInput["category"],
    summary: String(formData.get("summary") ?? ""),
    body: String(formData.get("body") ?? ""),
    keyPoints,
    ctaLabel: String(formData.get("ctaLabel") ?? ""),
    ctaUrl: String(formData.get("ctaUrl") ?? ""),
    coverImageUrl: String(formData.get("coverImageUrl") ?? ""),
    status: String(formData.get("status") ?? "inactive") as UpdateFormInput["status"],
    publishedAt: String(formData.get("publishedAt") ?? ""),
    markAsUpdated: String(formData.get("markAsUpdated") ?? "") === "on" || String(formData.get("markAsUpdated") ?? "") === "true",
  }
}
