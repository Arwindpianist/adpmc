import { after, NextResponse, type NextRequest } from "next/server"
import { z } from "zod"

import { getRequestIp } from "@/lib/admin-auth"
import { sanitizeRef, type SubscribeState } from "@/lib/email/shared"
import { allowSignupAttempt, emailOrigin, normalizeEmail, requestSubscription, sendConfirmation } from "@/lib/email/subscribers"

const SUCCESS: SubscribeState = { ok: true, message: "Check your inbox to confirm" }

const subscribeSchema = z.object({
  email: z.string().trim().max(254).pipe(z.email()),
  name: z.string().trim().max(60),
  source: z.enum(["updates_popup", "article_inline", "newsletter_page"]),
})

async function subscribe(formData: FormData): Promise<SubscribeState> {
  if (String(formData.get("website") ?? "").trim()) return SUCCESS

  if (formData.get("consent") !== "on") {
    return { ok: false, field: "consent", message: "Please tick the box to agree to receive email updates." }
  }
  const parsed = subscribeSchema.safeParse({
    email: String(formData.get("email") ?? ""),
    name: String(formData.get("name") ?? ""),
    source: String(formData.get("source") ?? ""),
  })
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    if (issue?.path[0] === "email") return { ok: false, field: "email", message: "Enter a valid email address." }
    return { ok: false, message: "Please check the form and try again." }
  }

  try {
    const ip = await getRequestIp()
    if (!(await allowSignupAttempt(ip))) {
      return { ok: false, message: "Too many signup attempts. Please try again later." }
    }
    const origin = await emailOrigin()
    const request = await requestSubscription({
      email: normalizeEmail(parsed.data.email),
      name: parsed.data.name || null,
      source: parsed.data.source,
      ref: parsed.data.source === "newsletter_page" ? sanitizeRef(String(formData.get("ref") ?? "")) : null,
    })
    if (request) {
      after(async () => {
        try {
          await sendConfirmation(request.subscriber, request.token, origin)
        } catch (error) {
          console.error("Confirmation email failed", error)
        }
      })
    }
    return SUCCESS
  } catch (error) {
    console.error("Signup failed", error)
    return { ok: false, message: "Something went wrong. Please try again." }
  }
}

// A route handler, because the proxy re-fetches /updates pages and drops POST bodies.
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin")
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host")
  if (origin && URL.canParse(origin) && new URL(origin).host !== host) {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 403 })
  }
  const formData = await request.formData().catch(() => null)
  if (!formData) return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 })
  return NextResponse.json(await subscribe(formData))
}
