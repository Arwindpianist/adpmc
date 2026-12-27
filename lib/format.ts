const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const

export const SITE_TIME_ZONE = "Asia/Kuala_Lumpur"

export function toIsoDate(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return typeof value === "string" ? value.slice(0, 10) : ""
  }
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: SITE_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date)
}

export function formatDisplayDate(isoDate: string): string {
  const source = isoDate.includes("T") ? toIsoDate(isoDate) : isoDate
  const [year, month, day] = source.split("-").map(Number)
  if (!year || !month || !day) return isoDate
  return `${day} ${MONTHS[month - 1]} ${year}`
}

export function isWithinDays(value: Date | string | null | undefined, days: number, now = new Date()): boolean {
  if (!value) return false
  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) return false
  return now.getTime() - date.getTime() <= days * 24 * 60 * 60 * 1000 && now.getTime() >= date.getTime()
}

export function estimateReadingMinutes(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 200))
}
