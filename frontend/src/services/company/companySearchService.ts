import { USE_MOCK_API } from '@/config/app'
import { hasPermission, matchesSearch, simulateNetworkDelay } from '@/mocks/mockServer'
import { visibleFacilities } from '@/mocks/workspaceQueries'
import { requireWorkspace } from '@/mocks/workspaceStore'
import { PATHS, companyPaths } from '@/routes/paths'
import type { SearchResult } from '@/types/common'
import { http } from '../api/httpClient'
import { toQueryString } from '../api/queryString'

export type CompanySearchKind = 'facility' | 'location' | 'staff'

/**
 * Top-bar search in the company portal: warehouses, branches, bin locations and staff.
 * Products and orders join the results in later sets.
 */
export const companySearchService = {
  /** GET /company/search?q= */
  async search(term: string): Promise<Array<SearchResult<CompanySearchKind>>> {
    if (!USE_MOCK_API) return http.get(`/company/search${toQueryString({ q: term })}`)

    await simulateNetworkDelay(200)
    const { workspace } = requireWorkspace()
    const facilities = hasPermission('warehouses', 'view') ? visibleFacilities(workspace) : []
    const facilityIds = new Set(facilities.map((facility) => facility.id))

    const facilityHits = facilities
      .filter((facility) => matchesSearch(term, facility.name, facility.code, facility.city))
      .slice(0, 5)
      .map((facility): SearchResult<CompanySearchKind> => ({
        kind: 'facility',
        id: facility.id,
        title: `${facility.code} • ${facility.name}`,
        subtitle: `${facility.kind === 'warehouse' ? 'Warehouse' : 'Branch'} · ${facility.city}`,
        link: companyPaths.facilityDetails(facility.id),
      }))
    const binHits = workspace.bins
      .filter((bin) => facilityIds.has(bin.warehouseId) && matchesSearch(term, bin.code))
      .slice(0, 4)
      .map((bin): SearchResult<CompanySearchKind> => ({
        kind: 'location',
        id: bin.id,
        title: bin.code,
        subtitle: `Bin location · ${workspace.facilities.find((facility) => facility.id === bin.warehouseId)?.code ?? ''}`,
        link: `${PATHS.companyLocations}?warehouse=${bin.warehouseId}&search=${encodeURIComponent(bin.code)}`,
      }))
    const staffHits = (hasPermission('staff', 'view') ? workspace.staff : [])
      .filter((member) => matchesSearch(term, member.fullName, member.email))
      .slice(0, 4)
      .map((member): SearchResult<CompanySearchKind> => ({
        kind: 'staff',
        id: member.id,
        title: member.fullName,
        subtitle: member.email,
        link: `${PATHS.companyStaff}?search=${encodeURIComponent(member.fullName)}`,
      }))
    return [...facilityHits, ...binHits, ...staffHits]
  },
}
