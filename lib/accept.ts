type AcceptEntry = {
  type: string
  q: number
}

export function parseAccept(header: string | null): AcceptEntry[] {
  if (!header) return []
  return header
    .split(",")
    .map((part) => {
      const [rawType, ...params] = part.trim().split(";")
      const type = rawType.trim().toLowerCase()
      const qParam = params.find((param) => param.trim().startsWith("q="))
      const q = qParam ? Number(qParam.trim().slice(2)) : 1
      return { type, q: Number.isFinite(q) ? q : 1 }
    })
    .filter((entry) => entry.type.length > 0)
}

/** True only when the client explicitly prefers text/markdown over HTML. */
export function prefersMarkdown(header: string | null): boolean {
  const entries = parseAccept(header)
  if (entries.length === 0) return false
  const markdown = entries.find((entry) => entry.type === "text/markdown")
  if (!markdown || markdown.q <= 0) return false
  const html = entries.find((entry) => entry.type === "text/html" || entry.type === "application/xhtml+xml")
  const htmlQ = html?.q ?? 0
  if (markdown.q > htmlQ) return true
  if (markdown.q < htmlQ) return false
  const star = entries.find((entry) => entry.type === "*/*")
  if (!html && star && markdown.q > star.q) return true
  return markdown.q > htmlQ
}
