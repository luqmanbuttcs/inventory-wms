/**
 * Shapes shared by every list endpoint, so all tables page and filter the same way.
 *
 * The real NestJS API should accept these as query-string values
 * (e.g. GET /platform/companies?search=noor&page=2&pageSize=10)
 * and answer with a PagedResult.
 */
export interface ListQuery {
  search?: string
  page: number
  pageSize: number
}

export interface PagedResult<T> {
  items: T[]
  /** Total matching rows across all pages (used for "Showing 1–10 of 42"). */
  total: number
  page: number
  pageSize: number
}
