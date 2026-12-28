import { getAdminSession } from "@/lib/admin-auth"
import { listSubscribers } from "@/lib/email/subscribers"
import { toIsoDate } from "@/lib/format"

function cell(value: string | null | undefined): string {
  let text = value ?? ""
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`
  return `"${text.replace(/"/g, '""')}"`
}

export async function GET() {
  const session = await getAdminSession()
  if (!session) return new Response("Unauthorized", { status: 401 })
  const rows = await listSubscribers()
  const header = ["email", "name", "status", "source", "ref", "tags", "consent_at", "confirmed_at", "unsubscribed_at", "created_at", "notes"]
  const lines = rows.map((row) =>
    [
      row.email,
      row.name,
      row.status,
      row.source,
      row.ref,
      row.tags.join("; "),
      row.consentAt?.toISOString(),
      row.confirmedAt?.toISOString(),
      row.unsubscribedAt?.toISOString(),
      row.createdAt.toISOString(),
      row.notes,
    ]
      .map(cell)
      .join(",")
  )
  return new Response(`\uFEFF${[header.join(","), ...lines].join("\r\n")}\r\n`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="subscribers-${toIsoDate(new Date())}.csv"`,
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
    },
  })
}
