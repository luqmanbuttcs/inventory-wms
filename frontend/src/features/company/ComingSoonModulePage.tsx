import { Hammer } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { PATHS } from '@/routes/paths'
import { COMPANY_CRUMB } from './companyNav'

/** Placeholder inside the company portal for modules built in later sets. */
interface ComingSoonModulePageProps {
  title: string
  set: string
  description: string
}

export function ComingSoonModulePage({ title, set, description }: ComingSoonModulePageProps) {
  return (
    <>
      <PageHeader breadcrumbs={[COMPANY_CRUMB, { label: title }]} title={title} />
      <Card className="mx-auto flex max-w-xl flex-col items-center gap-3 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-surface-container text-primary">
          <Hammer className="size-6" aria-hidden="true" />
        </span>
        <h2 className="text-title-lg text-on-surface">Coming in {set}</h2>
        <p className="text-body-md text-on-surface-variant">{description}</p>
        <ButtonLink to={PATHS.companyDashboard} variant="secondary">
          Back to dashboard
        </ButtonLink>
      </Card>
    </>
  )
}
