/**
 * Formatting helpers so numbers, money and dates look the same on every screen.
 * Pakistan conventions: PKR shown as "Rs 24,999", dates as "11 Dec 2026".
 */

const LOCALE = 'en-PK'

/** 24999 -> "Rs 24,999" (no decimals: subscription prices are whole rupees). */
export function formatCurrency(amount: number): string {
  return `Rs ${Math.round(amount).toLocaleString(LOCALE)}`
}

/** 2480000 -> "2.48M", 12480 -> "12.5K" */
export function formatCompact(value: number): string {
  return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 2 }).format(value)
}

export function formatNumber(value: number): string {
  return value.toLocaleString(LOCALE)
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const pad = (value: number) => String(value).padStart(2, '0')

/** "11 Dec 2026" (null-safe: "—" when there is no date). Built by hand so every browser shows the same text. */
export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso)
  return `${pad(date.getDate())} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

/** "11 Dec 2026, 14:22" */
export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(iso)
  return `${formatDate(iso)}, ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

/** "5 mins ago", "3 hours ago", "2 days ago", then a normal date. */
export function formatRelativeTime(iso: string): string {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes} min${minutes === 1 ? '' : 's'} ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`
  return formatDate(iso)
}

/** "Bilal Ahmed" -> "BA" */
export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter((word) => /^[A-Za-z]/.test(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

/** Limits: null means unlimited. */
export function formatLimit(value: number | null): string {
  return value === null ? 'Unlimited' : formatNumber(value)
}

/** 25 -> "25 GB", 1000 -> "1 TB" */
export function formatStorage(gigabytes: number): string {
  return gigabytes >= 1000 ? `${gigabytes / 1000} TB` : `${gigabytes} GB`
}
