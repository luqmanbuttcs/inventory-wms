import { NavLink } from 'react-router'
import { Boxes, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react'
import { APP_NAME } from '@/config/app'
import { cn } from '@/utils/cn'
import type { NavSection } from './navTypes'

/**
 * Portal sidebar.
 * - Desktop: always visible; can be collapsed to icons only.
 * - Phone/tablet: hidden; opens as an overlay from the hamburger button in the top bar.
 * The current page's link is highlighted automatically by NavLink (aria-current="page").
 */
interface SidebarProps {
  sections: NavSection[]
  portalLabel: string
  homePath: string
  isCollapsed: boolean
  onToggleCollapsed: () => void
  isMobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({ sections, portalLabel, homePath, isCollapsed, onToggleCollapsed, isMobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      {/* Dark backdrop behind the mobile menu. */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-30 bg-on-surface/40 lg:hidden" aria-hidden="true" onClick={onCloseMobile} />
      )}

      <aside
        aria-label={`${portalLabel} navigation`}
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-outline-variant bg-surface transition-transform duration-200',
          'lg:sticky lg:top-0 lg:h-dvh lg:translate-x-0 lg:transition-[width]',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full',
          isCollapsed && 'lg:w-[72px]',
        )}
      >
        <div className="flex h-16 items-center justify-between gap-2 border-b border-outline-variant px-4">
          <NavLink to={homePath} className="flex min-w-0 items-center gap-2" onClick={onCloseMobile}>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-primary text-on-primary">
              <Boxes className="size-5" aria-hidden="true" />
            </span>
            <span className={cn('flex min-w-0 flex-col', isCollapsed && 'lg:hidden')}>
              <span className="font-display text-title-md leading-none text-on-surface">{APP_NAME}</span>
              <span className="truncate text-label-sm text-on-surface-variant">{portalLabel}</span>
            </span>
          </NavLink>
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="rounded p-1 text-on-surface-variant hover:bg-surface-low lg:hidden"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3">
          {sections.map((section, index) => (
            <div key={section.title ?? index} className="mb-4 flex flex-col gap-1">
              {section.title && (
                <p className={cn('px-3 pb-1 text-label-sm tracking-wide text-on-surface-variant uppercase', isCollapsed && 'lg:sr-only')}>
                  {section.title}
                </p>
              )}
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  title={isCollapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-label-lg transition-colors',
                      isActive
                        ? 'bg-surface-container text-primary'
                        : 'text-on-surface-variant hover:bg-surface-low hover:text-on-surface',
                      isCollapsed && 'lg:justify-center lg:px-0',
                    )
                  }
                >
                  <item.icon className="size-4 shrink-0" aria-hidden="true" />
                  <span className={cn('flex-1', isCollapsed && 'lg:sr-only')}>{item.label}</span>
                  {item.badge && (
                    <span className={cn('rounded-full bg-surface-low px-2 text-label-sm text-on-surface-variant', isCollapsed && 'lg:hidden')}>
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="hidden border-t border-outline-variant p-3 lg:block">
          <button
            type="button"
            onClick={onToggleCollapsed}
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
            className={cn(
              'flex w-full items-center gap-3 rounded-md px-3 py-2 text-label-md text-on-surface-variant hover:bg-surface-low hover:text-on-surface',
              isCollapsed && 'justify-center px-0',
            )}
          >
            {isCollapsed ? <PanelLeftOpen className="size-4" aria-hidden="true" /> : <PanelLeftClose className="size-4" aria-hidden="true" />}
            {!isCollapsed && 'Collapse sidebar'}
          </button>
        </div>
      </aside>
    </>
  )
}
