import type { PermissionAction, PermissionMatrix, PermissionModule } from '@/types/permissions'

/**
 * Return a copy of the matrix with one action switched on or off.
 * Rule: every action needs "view" (you can't edit what you can't see), so
 * ticking any action also ticks "view", and unticking "view" clears the row.
 */
export function toggleMatrix(matrix: PermissionMatrix, module: PermissionModule, action: PermissionAction): PermissionMatrix {
  const current = matrix[module] ?? []
  let next: PermissionAction[]
  if (current.includes(action)) {
    next = action === 'view' ? [] : current.filter((item) => item !== action)
  } else {
    next = [...new Set<PermissionAction>(['view', ...current, action])]
  }
  return { ...matrix, [module]: next }
}
