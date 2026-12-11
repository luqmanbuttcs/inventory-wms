import type { LucideIcon } from 'lucide-react'

/** One link in a portal sidebar. */
export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  /** Small tag after the label, e.g. "Soon". */
  badge?: string
}

/** A group of links with an optional heading ("Billing", "Access"...). */
export interface NavSection {
  title?: string
  items: NavItem[]
}
