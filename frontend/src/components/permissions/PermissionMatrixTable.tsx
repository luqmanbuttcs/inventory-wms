import { Check, Minus } from 'lucide-react'
import { PERMISSION_ACTIONS, PLATFORM_MODULES, type PermissionAction, type PermissionMatrix, type PermissionModule } from '@/types/permissions'

/**
 * Grid of modules (rows) × actions (columns).
 * - Editable: each cell is a checkbox.
 * - Read-only: each cell shows a tick or a dash.
 * Defaults to the platform modules; the company portal passes COMPANY_MODULES.
 */
interface PermissionMatrixTableProps {
  matrix: PermissionMatrix
  caption: string
  modules?: ReadonlyArray<{ key: PermissionModule; label: string }>
  actions?: ReadonlyArray<{ key: PermissionAction; label: string }>
  /** Heading of the first column. */
  moduleHeading?: string
  /** Pass to make the cells editable. */
  onToggle?: (module: PermissionModule, action: PermissionAction) => void
}

export function PermissionMatrixTable({
  matrix,
  caption,
  modules = PLATFORM_MODULES,
  actions = PERMISSION_ACTIONS,
  moduleHeading = 'Platform module',
  onToggle,
}: PermissionMatrixTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-body-md">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-outline-variant bg-surface-low">
            <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
              {moduleHeading}
            </th>
            {actions.map((action) => (
              <th key={action.key} scope="col" className="px-3 py-3 text-center text-label-md text-on-surface-variant">
                {action.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {modules.map((module) => (
            <tr key={module.key} className="border-b border-outline-variant last:border-b-0">
              <th scope="row" className="px-4 py-3 text-label-lg whitespace-nowrap text-on-surface">
                {module.label}
              </th>
              {actions.map((action) => {
                const isAllowed = matrix[module.key]?.includes(action.key) ?? false
                return (
                  <td key={action.key} className="px-3 py-3 text-center">
                    {onToggle ? (
                      <input
                        type="checkbox"
                        checked={isAllowed}
                        onChange={() => onToggle(module.key, action.key)}
                        aria-label={`${module.label}: ${action.label}`}
                        className="size-4 cursor-pointer accent-primary"
                      />
                    ) : isAllowed ? (
                      <Check className="mx-auto size-4 text-success" aria-label="Allowed" />
                    ) : (
                      <Minus className="mx-auto size-4 text-on-surface-variant" aria-label="Not allowed" />
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
