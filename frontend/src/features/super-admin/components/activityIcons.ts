import { Building2, CreditCard, Repeat, ShieldCheck, UserCog, type LucideIcon } from 'lucide-react'
import type { ActivityEvent } from '@/types/platform'

/** Icon per platform activity kind (used with the shared ActivityFeed). */
export const PLATFORM_ACTIVITY_ICONS: Record<ActivityEvent['kind'], LucideIcon> = {
  company: Building2,
  billing: CreditCard,
  subscription: Repeat,
  user: UserCog,
  security: ShieldCheck,
}
