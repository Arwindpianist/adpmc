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

/** Day and month in Asia/Kuala_Lumpur, e.g. "28 Dec". */
export function formatDayMonth(value: Date | string): string {
  const [, month, day] = toIsoDate(value).split("-").map(Number)
  return `${day} ${MONTHS[month - 1]}`
}

// Malaysia has used a fixed UTC+08:00 offset with no daylight saving since 1982.
const MYT_OFFSET_MS = 8 * 60 * 60 * 1000

export function mytHour(value: Date = new Date()): number {
  return new Date(value.getTime() + MYT_OFFSET_MS).getUTCHours()
}

/** Date and 24-hour time in Asia/Kuala_Lumpur, e.g. "28 Dec, 14:05". */
export function formatDateTime(value: Date | string): string {
  const date = value instanceof Date ? value : new Date(value)
  const time = new Date(date.getTime() + MYT_OFFSET_MS).toISOString().slice(11, 16)
  return `${formatDayMonth(date)}, ${time}`
}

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
