import { Badge } from '@/components/ui/Badge'

/** How one status looks: its text and its badge colour. */
export interface StatusStyle {
  label: string
  tone: 'neutral' | 'primary' | 'success' | 'warning' | 'error'
}

/**
 * Shows a status using a map of styles (e.g. COMPANY_STATUS, STAFF_STATUS):
 *   <StatusBadge status={company.status} styles={COMPANY_STATUS} />
 * The text label always goes with the colour, so meaning never depends on colour alone.
 */
interface StatusBadgeProps<S extends string> {
  status: S
  styles: Record<S, StatusStyle>
}

export function StatusBadge<S extends string>({ status, styles }: StatusBadgeProps<S>) {
  // Fall back to the raw value if a new status hasn't been added to the map yet.
  const style = styles[status] ?? { label: status, tone: 'neutral' }
  return <Badge tone={style.tone}>{style.label}</Badge>
}
