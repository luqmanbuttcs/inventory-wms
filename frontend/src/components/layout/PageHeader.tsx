import { Fragment, type ReactNode } from 'react'
import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'

/**
 * Top of every portal page: breadcrumbs, title, short description and action buttons.
 *
 *   <PageHeader
 *     breadcrumbs={[{ label: 'Super Admin', to: PATHS.superAdminDashboard }, { label: 'Companies' }]}
 *     title="Companies Management"
 *     description="..."
 *     actions={<Button>Add Company</Button>}
 *   />
 * The last breadcrumb is the current page (no link).
 */
export interface Breadcrumb {
  label: string
  to?: string
}

interface PageHeaderProps {
  breadcrumbs: Breadcrumb[]
  title: ReactNode
  description?: ReactNode
  actions?: ReactNode
}

export function PageHeader({ breadcrumbs, title, description, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-1 text-label-md text-on-surface-variant">
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1
            return (
              <Fragment key={`${crumb.label}-${index}`}>
                <li>
                  {crumb.to && !isLast ? (
                    <Link to={crumb.to} className="hover:text-primary hover:underline">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'text-on-surface' : undefined}>
                      {crumb.label}
                    </span>
                  )}
                </li>
                {!isLast && (
                  <li aria-hidden="true">
                    <ChevronRight className="size-3.5" />
                  </li>
                )}
              </Fragment>
            )
          })}
        </ol>
      </nav>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="font-display text-headline-lg text-on-surface">{title}</h1>
          {description && <p className="max-w-3xl text-body-md text-on-surface-variant">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
    </div>
  )
}
