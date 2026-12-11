import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'
import { Logo } from './Logo'
import { SandboxStrip } from './EnvironmentBadge'

/**
 * Shared layout for all Set 01 screens (login, password, registration):
 * a white top bar with the logo, and the page content centred below.
 *
 * headerRight: what to show on the right of the top bar
 *              (environment badge, "Back" link, registration stepper...).
 * width:       how wide the content column is.
 */
type ContentWidth = 'sm' | 'md' | 'lg' | 'xl'

const widthClasses: Record<ContentWidth, string> = {
  sm: 'max-w-md', // single auth card (~460px)
  md: 'max-w-2xl',
  lg: 'max-w-4xl', // environment cards, company login, registration
  xl: 'max-w-5xl',
}

interface AuthLayoutProps {
  children: ReactNode
  headerRight?: ReactNode
  headerCenter?: ReactNode
  width?: ContentWidth
  /** Centre the content vertically (good for short pages like login). */
  centered?: boolean
}

export function AuthLayout({ children, headerRight, headerCenter, width = 'sm', centered = true }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col">
      <SandboxStrip />
      <header className="border-b border-outline-variant bg-surface">
        <div className="mx-auto flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <Logo />
          {headerCenter}
          {headerRight}
        </div>
      </header>

      <main className={cn('flex flex-1 justify-center px-4 py-10 sm:px-8 sm:py-12', centered && 'items-center')}>
        <div className={cn('w-full', widthClasses[width])}>{children}</div>
      </main>
    </div>
  )
}
