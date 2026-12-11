import { Badge } from '@/components/ui/Badge'

/**
 * Shows a status using one of the maps in platformOptions.ts:
 *   <StatusBadge status={company.status} styles={COMPANY_STATUS} />
 */
interface StatusBadgeProps<S extends string> {
  status: S
  styles: Record<S, { label: string; tone: 'neutral' | 'primary' | 'success' | 'warning' | 'error' }>
}

export function StatusBadge<S extends string>({ status, styles }: StatusBadgeProps<S>) {
  const style = styles[status]
  return <Badge tone={style.tone}>{style.label}</Badge>
}
