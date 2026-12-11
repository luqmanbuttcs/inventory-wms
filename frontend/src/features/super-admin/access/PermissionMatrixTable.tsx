import { Check, Minus } from 'lucide-react'
import { PERMISSION_ACTIONS, PLATFORM_MODULES, type PermissionAction, type PermissionMatrix, type PlatformModule } from '@/types/permissions'

/**
 * Grid of modules (rows) × actions (columns).
 * - Editable: each cell is a checkbox.
 * - Read-only: each cell shows a tick or a dash.
 */
interface PermissionMatrixTableProps {
  matrix: PermissionMatrix
  caption: string
  /** Pass to make the cells editable. */
  onToggle?: (module: PlatformModule, action: PermissionAction) => void
}

export function PermissionMatrixTable({ matrix, caption, onToggle }: PermissionMatrixTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-body-md">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-outline-variant bg-surface-low">
            <th scope="col" className="px-4 py-3 text-label-md text-on-surface-variant">
              Platform module
            </th>
            {PERMISSION_ACTIONS.map((action) => (
              <th key={action.key} scope="col" className="px-3 py-3 text-center text-label-md text-on-surface-variant">
                {action.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {PLATFORM_MODULES.map((module) => (
            <tr key={module.key} className="border-b border-outline-variant last:border-b-0">
              <th scope="row" className="px-4 py-3 text-label-lg whitespace-nowrap text-on-surface">
                {module.label}
              </th>
              {PERMISSION_ACTIONS.map((action) => {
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
