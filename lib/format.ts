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

// Malaysia has used a fixed UTC+08:00 offset with no daylight saving since 1982.
const MYT_OFFSET_MS = 8 * 60 * 60 * 1000

/** Format an instant as a datetime-local value in Asia/Kuala_Lumpur. */
export function toMytInputValue(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value)
  return new Date(date.getTime() + MYT_OFFSET_MS).toISOString().slice(0, 16)
}

/** Parse a datetime-local value as Asia/Kuala_Lumpur, or an ISO string that carries its own offset. */
export function parseMytInputValue(value: string): Date {
  const trimmed = value.trim()
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(trimmed)) {
    return new Date(`${trimmed}+08:00`)
  }
  if (/(Z|[+-]\d{2}:\d{2})$/i.test(trimmed)) return new Date(trimmed)
  return new Date(Number.NaN)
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
