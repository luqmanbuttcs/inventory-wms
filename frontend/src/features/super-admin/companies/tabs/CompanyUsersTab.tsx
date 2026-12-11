import { useCallback, useState } from 'react'
import { Users } from 'lucide-react'
import { DataTable, type Column } from '@/components/table/DataTable'
import { Pagination } from '@/components/table/Pagination'
import { TableToolbar } from '@/components/table/TableToolbar'
import { Card } from '@/components/ui/Card'
import { EmptyState, ErrorState } from '@/components/ui/DataStates'
import { useAsync } from '@/hooks/useAsync'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { companyService } from '@/services/platform/companyService'
import type { CompanyUser } from '@/types/company'
import { formatDateTime } from '@/utils/format'
import { StatusBadge } from '../../components/StatusBadge'

/** Staff accounts of ONE company (read-only for the Super Admin). */

const PAGE_SIZE = 8
const ACTIVE_STYLES = { active: { label: 'Active', tone: 'success' as const }, inactive: { label: 'Inactive', tone: 'neutral' as const } }

const columns: Column<CompanyUser>[] = [
  {
    header: 'Name',
    cell: (user) => (
      <div className="flex flex-col">
        <span className="text-label-lg">{user.fullName}</span>
        <span className="text-body-sm text-on-surface-variant">{user.email}</span>
      </div>
    ),
  },
  { header: 'Role', cell: (user) => user.roleLabel },
  { header: 'Status', cell: (user) => <StatusBadge status={user.isActive ? 'active' : 'inactive'} styles={ACTIVE_STYLES} /> },
  { header: 'Last sign-in', cell: (user) => formatDateTime(user.lastLoginAt) },
]

export function CompanyUsersTab({ companyId }: { companyId: string }) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const debouncedSearch = useDebouncedValue(search)

  const loadUsers = useCallback(
    () => companyService.listUsers(companyId, { search: debouncedSearch, page, pageSize: PAGE_SIZE }),
    [companyId, debouncedSearch, page],
  )
  const { data, isLoading, error, reload } = useAsync(loadUsers)

  return (
    <Card padding="none">
      <TableToolbar
        search={search}
        onSearchChange={(value) => {
          setSearch(value)
          setPage(1)
        }}
        searchPlaceholder="Search this company's users…"
      />
      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <>
          <DataTable
            caption="Company staff accounts"
            columns={columns}
            rows={data?.items ?? []}
            getRowId={(user) => user.id}
            isLoading={isLoading}
            emptyState={<EmptyState icon={Users} title="No users found" />}
          />
          {data && data.total > 0 && (
            <Pagination page={page} pageSize={PAGE_SIZE} total={data.total} onPageChange={setPage} itemLabel="users" />
          )}
        </>
      )}
    </Card>
  )
}
