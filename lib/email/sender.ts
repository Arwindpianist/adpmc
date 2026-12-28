import nodemailer from "nodemailer"

import { companyEmail, siteName } from "@/lib/site-seo"

export type EmailMessage = {
  to: string
  subject: string
  html: string
  text: string
  headers?: Record<string, string>
}

export type SendResult = { status: "sent" | "dry_run" | "failed"; error: string | null }

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null

function credentials() {
  const user = process.env.ZOHO_EMAIL?.trim()
  const pass = process.env.ZOHO_PASSWORD?.trim()
  return user && pass ? { user, pass } : null
}

export function isDryRun(): boolean {
  return credentials() === null
}

function getTransporter(auth: { user: string; pass: string }) {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: "smtp.zoho.com",
      port: 465,
      secure: true,
      pool: true,
      maxConnections: 1,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
      auth,
    })
  }
  return transporter
}

/** The single outbound email entry point. Swap the provider here. */
export async function sendEmail({ to, subject, html, text, headers }: EmailMessage): Promise<SendResult> {
  const auth = credentials()
  if (!auth) {
    console.info(`[email dry-run] to=${to} subject=${JSON.stringify(subject)}\n${text}`)
    return { status: "dry_run", error: null }
  }
  try {
    await getTransporter(auth).sendMail({
      from: { name: siteName, address: auth.user },
      replyTo: companyEmail,
      to,
      subject,
      html,
      text,
      headers,
    })
    return { status: "sent", error: null }
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown email error"
    return { status: "failed", error: message.slice(0, 500) }
  }
}
