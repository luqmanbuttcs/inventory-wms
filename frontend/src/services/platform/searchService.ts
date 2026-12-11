import { USE_MOCK_API } from '@/config/app'
import { hasPermission, matchesSearch, simulateNetworkDelay } from '@/mocks/mockServer'
import { getPlatformStore } from '@/mocks/platformStore'
import { PATHS, superAdminPaths } from '@/routes/paths'
import type { PlatformSearchResult } from '@/types/platform'
import { http } from '../api/httpClient'
import { toQueryString } from '../api/queryString'

/** Search box in the Super Admin top bar: companies, invoices and transactions. */
export const searchService = {
  /** GET /platform/search?q= */
  async search(term: string): Promise<PlatformSearchResult[]> {
    if (!USE_MOCK_API) return http.get(`/platform/search${toQueryString({ q: term })}`)

    await simulateNetworkDelay(200)
    const store = getPlatformStore()
    // Only search what the user is allowed to see.
    const companies = (hasPermission('companies', 'view') ? store.companies : [])
      .filter((company) => matchesSearch(term, company.name, company.code, company.slug))
      .slice(0, 5)
      .map((company): PlatformSearchResult => ({
        kind: 'company',
        id: company.id,
        title: company.name,
        subtitle: `${company.code} · ${company.city}`,
        link: superAdminPaths.companyDetails(company.id),
      }))
    const invoices = (hasPermission('billing', 'view') ? store.invoices : [])
      .filter((invoice) => matchesSearch(term, invoice.number))
      .slice(0, 3)
      .map((invoice): PlatformSearchResult => ({
        kind: 'invoice',
        id: invoice.id,
        title: invoice.number,
        subtitle: invoice.companyName,
        link: superAdminPaths.invoicePrint(invoice.id),
      }))
    const transactions = (hasPermission('transactions', 'view') ? store.transactions : [])
      .filter((txn) => matchesSearch(term, txn.id))
      .slice(0, 3)
      .map((txn): PlatformSearchResult => ({
        kind: 'transaction',
        id: txn.id,
        title: txn.id,
        subtitle: txn.companyName,
        link: `${PATHS.superAdminTransactions}?id=${txn.id}`,
      }))
    return [...companies, ...invoices, ...transactions]
  },
}
