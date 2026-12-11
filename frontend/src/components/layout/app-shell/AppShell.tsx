import { useState, type ReactNode } from 'react'
import { Outlet } from 'react-router'
import { Menu } from 'lucide-react'
import { STORAGE_KEYS } from '@/config/app'
import { EnvironmentBadge, SandboxStrip } from '../EnvironmentBadge'
import type { NavSection } from './navTypes'
import { ProfileMenu, type ProfileLink } from './ProfileMenu'
import { Sidebar } from './Sidebar'

/**
 * The frame around every signed-in page: sidebar + top bar + page content.
 * Each portal (Super Admin, Company, Staff...) passes its own navigation,
 * so every role sees only its own menu.
 *
 * Pages are rendered where <Outlet /> is.
 */
interface AppShellProps {
  portalLabel: string
  homePath: string
  signOutPath: string
  navSections: NavSection[]
  /** Optional content at the start of the top bar (e.g. company name and warehouse picker). */
  topBarStart?: ReactNode
  /** Optional search box in the top bar. */
  search?: ReactNode
  /** Optional bell icon with notifications. */
  notifications?: ReactNode
  /** Extra links in the profile drop-down (e.g. "Company profile"). */
  profileLinks?: ProfileLink[]
}

function loadCollapsed(): boolean {
  return localStorage.getItem(STORAGE_KEYS.sidebarCollapsed) === 'true'
}

export function AppShell({ portalLabel, homePath, signOutPath, navSections, topBarStart, search, notifications, profileLinks }: AppShellProps) {
  const [isCollapsed, setIsCollapsed] = useState(loadCollapsed)
  const [isMobileOpen, setIsMobileOpen] = useState(false)

  function toggleCollapsed() {
    setIsCollapsed((value) => {
      localStorage.setItem(STORAGE_KEYS.sidebarCollapsed, String(!value))
      return !value
    })
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background print:bg-white">
      {/* print:hidden = left out when printing (e.g. invoices). */}
      <div className="print:hidden">
        <SandboxStrip />
      </div>
      <div className="flex flex-1">
        <div className="contents print:hidden">
          <Sidebar
            sections={navSections}
            portalLabel={portalLabel}
            homePath={homePath}
            isCollapsed={isCollapsed}
            onToggleCollapsed={toggleCollapsed}
            isMobileOpen={isMobileOpen}
            onCloseMobile={() => setIsMobileOpen(false)}
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-20 flex h-16 items-center print:hidden gap-3 border-b border-outline-variant bg-surface px-4 md:px-6">
            <button
              type="button"
              onClick={() => setIsMobileOpen(true)}
              aria-label="Open navigation"
              className="rounded p-2 text-on-surface-variant hover:bg-surface-low lg:hidden"
            >
              <Menu className="size-5" aria-hidden="true" />
            </button>
            {topBarStart}
            <div className="min-w-0 flex-1">{search}</div>
            <div className="hidden md:block">
              <EnvironmentBadge showSwitch={false} />
            </div>
            {notifications}
            <ProfileMenu signOutPath={signOutPath} links={profileLinks} />
          </header>

          <main id="main-content" className="flex flex-1 flex-col gap-6 p-4 md:p-6 lg:p-8 print:p-0">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}
