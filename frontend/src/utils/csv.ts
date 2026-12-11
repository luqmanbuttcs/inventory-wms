/**
 * Download rows as a CSV file (opens in Excel).
 *
 *   downloadCsv('subscriptions.csv', ['Company', 'Plan'], rows.map((r) => [r.companyName, r.planName]))
 */
export function downloadCsv(fileName: string, headers: string[], rows: Array<Array<string | number>>): void {
  // Wrap every value in quotes and double any quotes inside it (CSV rule).
  const escape = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`
  const lines = [headers, ...rows].map((row) => row.map(escape).join(','))

  // A byte-order mark at the start makes Excel read the file as UTF-8 (so "•" and Urdu text show correctly).
  const BYTE_ORDER_MARK = String.fromCharCode(0xfeff)
  const blob = new Blob([BYTE_ORDER_MARK + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' })

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}
