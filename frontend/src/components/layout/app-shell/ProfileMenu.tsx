import { useCallback, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ChevronDown, LogOut, Repeat, type LucideIcon } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { useDismiss } from '@/hooks/useDismiss'
import { useEnvironment } from '@/hooks/useEnvironment'
import { useToast } from '@/hooks/useToast'
import { PATHS } from '@/routes/paths'
import { initialsOf } from '@/utils/format'

/** An extra link a portal adds to the menu, e.g. { label: 'Company profile', to: ..., icon: Building2 }. */
export interface ProfileLink {
  label: string
  to: string
  icon: LucideIcon
}

/** Avatar button in the top bar that opens the profile menu (details, links, switch environment, sign out). */
export function ProfileMenu({ signOutPath, links = [] }: { signOutPath: string; links?: ProfileLink[] }) {
  const { user, logout } = useAuth()
  const { environment } = useEnvironment()
  const toast = useToast()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setIsOpen(false), [])
  useDismiss(menuRef, isOpen, close)

  if (!user) return null
  const roleLabel = user.platformRoleName ?? user.companyRoleName ?? 'User'

  async function handleSignOut() {
    setIsOpen(false)
    // Leave the protected page first, so its guard doesn't redirect somewhere else.
    navigate(signOutPath, { replace: true })
    await logout()
    toast.info('You have been signed out.')
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-haspopup="menu"
        aria-label={`Account menu for ${user.fullName}`}
        aria-expanded={isOpen}
        className="flex items-center gap-2 rounded-md p-1 hover:bg-surface-low"
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-label-md text-on-primary">
          {initialsOf(user.fullName)}
        </span>
        <span className="hidden flex-col text-left md:flex">
          <span className="text-label-lg leading-tight text-on-surface">{user.fullName}</span>
          <span className="text-label-sm text-on-surface-variant">{roleLabel}</span>
        </span>
        <ChevronDown className="hidden size-4 text-on-surface-variant md:block" aria-hidden="true" />
      </button>

      {isOpen && (
        <div role="menu" className="absolute right-0 z-30 mt-2 w-64 rounded-lg border border-outline-variant bg-surface p-2 shadow-lg">
          <div className="border-b border-outline-variant px-3 pt-1 pb-3">
            <p className="text-label-lg text-on-surface">{user.fullName}</p>
            <p className="truncate text-body-sm text-on-surface-variant">{user.email}</p>
            <p className="mt-1 text-label-sm text-on-surface-variant">
              {roleLabel} · {environment?.label}
            </p>
          </div>
          {links.map((link) => (
            <Link
              key={link.to}
              role="menuitem"
              to={link.to}
              onClick={() => setIsOpen(false)}
              className="mt-1 flex items-center gap-2 rounded-md px-3 py-2 text-label-lg text-on-surface hover:bg-surface-low"
            >
              <link.icon className="size-4" aria-hidden="true" />
              {link.label}
            </Link>
          ))}
          <Link
            role="menuitem"
            to={PATHS.environment}
            className="mt-1 flex items-center gap-2 rounded-md px-3 py-2 text-label-lg text-on-surface hover:bg-surface-low"
          >
            <Repeat className="size-4" aria-hidden="true" />
            Switch environment
          </Link>
          <button
            role="menuitem"
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-label-lg text-error hover:bg-error-container"
          >
            <LogOut className="size-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}
