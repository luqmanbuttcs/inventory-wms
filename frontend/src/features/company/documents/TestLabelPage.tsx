import { useCallback, useState } from 'react'
import { useLocation } from 'react-router'
import { ArrowLeft, Printer } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, ButtonLink } from '@/components/ui/Button'
import { ErrorState, LoadingState } from '@/components/ui/DataStates'
import { useAsync } from '@/hooks/useAsync'
import { PATHS } from '@/routes/paths'
import { documentSettingsService } from '@/services/company/documentSettingsService'
import type { BarcodeSettings } from '@/types/workspace'
import { COMPANY_CRUMB, SETTINGS_CRUMB } from '../companyNav'
import { LABEL_SIZE_LABELS, SYMBOLOGY_LABELS } from '../companyOptions'
import { BarcodeLabel } from '../components/BarcodeLabel'
import { productLabelProps } from './sampleLabel'

/**
 * Prints one sample product label so the printer and label stock can be checked.
 * Uses the settings shown on the Document Settings page (even if not saved yet), otherwise the saved ones.
 */
export function TestLabelPage() {
  const location = useLocation()
  const [fromPage] = useState(() => (location.state as { barcode?: BarcodeSettings } | null)?.barcode ?? null)
  const loadSaved = useCallback(async () => fromPage ?? (await documentSettingsService.get()).barcode, [fromPage])
  const { data: barcode, error, reload } = useAsync(loadSaved)

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          breadcrumbs={[
            COMPANY_CRUMB,
            SETTINGS_CRUMB,
            { label: 'Documents & Alerts', to: PATHS.companyDocumentSettings },
            { label: 'Test Label' },
          ]}
          title="Print Test Label"
          description={
            barcode ? `${SYMBOLOGY_LABELS[barcode.symbology]} on ${LABEL_SIZE_LABELS[barcode.labelSize]}. Print at 100% scale.` : undefined
          }
          actions={
            <>
              <ButtonLink
                to={PATHS.companyDocumentSettings}
                variant="secondary"
                leftIcon={<ArrowLeft className="size-4" aria-hidden="true" />}
              >
                Back to settings
              </ButtonLink>
              <Button leftIcon={<Printer className="size-4" aria-hidden="true" />} disabled={!barcode} onClick={() => window.print()}>
                Print
              </Button>
            </>
          }
        />
      </div>
      {error && !barcode && <ErrorState message={error} onRetry={reload} />}
      {!barcode && !error && <LoadingState label="Preparing label…" />}
      {barcode && (
        <div className="flex justify-center rounded-lg bg-surface-low p-8 print:justify-start print:bg-white print:p-0">
          <BarcodeLabel {...productLabelProps(barcode)} />
        </div>
      )}
    </>
  )
}
