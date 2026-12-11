import { Link } from 'react-router'
import { Boxes } from 'lucide-react'
import { APP_NAME, APP_TAGLINE } from '@/config/app'
import { PATHS } from '@/routes/paths'

/** StockPulse logo. Clicking it returns to the landing page. */
export function Logo({ showTagline = false }: { showTagline?: boolean }) {
  return (
    <Link
      to={PATHS.home}
      className="flex items-center gap-2 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <span className="flex size-9 items-center justify-center rounded-md bg-primary text-on-primary">
        <Boxes className="size-5" aria-hidden="true" />
      </span>
      <span className="flex flex-col">
        <span className="font-display text-title-md leading-none text-on-surface">{APP_NAME}</span>
        {showTagline && <span className="text-label-sm text-on-surface-variant">{APP_TAGLINE}</span>}
      </span>
    </Link>
  )
}
