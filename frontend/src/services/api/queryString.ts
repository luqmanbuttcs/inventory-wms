/**
 * Turn a filter object into a URL query string for the real API.
 *   toQueryString({ search: 'noor', status: '', page: 2 }) -> "?search=noor&page=2"
 * Empty values are left out.
 */
export function toQueryString(query: object): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params.set(key, String(value))
  }
  const text = params.toString()
  return text ? `?${text}` : ''
}
