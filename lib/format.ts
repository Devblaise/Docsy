/** 880 KB, 2.4 MB: binary units, one decimal from MB up. */
export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${Math.round(kb)} KB`
  const mb = kb / 1024
  if (mb < 1024) return `${mb.toFixed(1)} MB`
  return `${(mb / 1024).toFixed(1)} GB`
}

/** Compact age for list rows: "now", "5m", "2h", "3d", "4w", "2y". */
export function formatShortAge(date: Date, now = Date.now()) {
  const minutes = Math.floor((now - date.getTime()) / 60_000)
  if (minutes < 1) return "now"
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d`
  if (days < 365) return `${Math.floor(days / 7)}w`
  return `${Math.floor(days / 365)}y`
}

/** "just now", "2h ago". */
export function formatAgo(date: Date) {
  const age = formatShortAge(date)
  return age === "now" ? "just now" : `${age} ago`
}

/** pluralize(6, "sheet") → "6 sheets". */
export function pluralize(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`
}

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

/** 1900 → "$19.00". */
export function formatCents(cents: number) {
  return usd.format(cents / 100)
}

// UTC so a date stored as midnight UTC shows the same day everywhere.
const mediumDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
})

/** "Jul 20, 2026". */
export function formatDate(date: Date) {
  return mediumDate.format(date)
}
