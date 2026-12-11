import type { NumberingSeries } from '@/types/workspace'

/**
 * Document numbers ("PO-2026-0891") built from a company's numbering settings.
 * Purchase orders, receipts, sales orders and invoices (Sets 06–08) all use this.
 *
 * Pattern tokens:
 *   {YYYY} -> 2026    {YY} -> 26    {MM} -> 12
 *   {000…} -> the counter, padded to that many digits ({0000} -> 0891)
 */
const COUNTER_TOKEN = /\{(0+)\}/

/** True when the pattern contains exactly one counter token such as {0000}. */
export function hasCounterToken(pattern: string): boolean {
  return (pattern.match(/\{0+\}/g) ?? []).length === 1
}

/** Only these tokens are allowed; anything else in braces is a mistake. */
export function findUnknownTokens(pattern: string): string[] {
  return (pattern.match(/\{[^}]*\}/g) ?? []).filter((token) => !/^\{(YYYY|YY|MM|0+)\}$/.test(token))
}

export function formatDocumentNumber(pattern: string, sequence: number, date: Date = new Date()): string {
  const year = String(date.getFullYear())
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return pattern
    .replace('{YYYY}', year)
    .replace('{YY}', year.slice(2))
    .replace('{MM}', month)
    .replace(COUNTER_TOKEN, (_, zeros: string) => String(sequence).padStart(zeros.length, '0'))
}

/** The number the next document of this type will get. */
export function nextDocumentNumber(series: NumberingSeries, date: Date = new Date()): string {
  return formatDocumentNumber(series.pattern, series.nextSequence, date)
}
