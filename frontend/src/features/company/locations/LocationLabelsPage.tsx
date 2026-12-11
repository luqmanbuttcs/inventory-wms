import { useCallback, useState } from 'react'
import { useLocation } from 'react-router'
import { ArrowLeft, Printer, Tag } from 'lucide-react'
import { SelectInput } from '@/components/form/SelectInput'
import { PageHeader } from '@/components/layout/PageHeader'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState, ErrorState, LoadingState } from '@/components/ui/DataStates'
import { useAsync } from '@/hooks/useAsync'
import { PATHS } from '@/routes/paths'
import { documentSettingsService } from '@/services/company/documentSettingsService'
import { locationService } from '@/services/company/locationService'
import type { LabelSize } from '@/types/workspace'
import { toOptions } from '@/utils/options'
import { LABEL_SIZE_LABELS } from '../companyOptions'
import { COMPANY_CRUMB } from '../companyNav'
import { BarcodeLabel } from '../components/BarcodeLabel'

/**
 * Print bin location labels. The Locations page sends the chosen bin ids in the router state.
 * Location codes contain letters, so they always use Code 128 barcodes.
 * The label size starts from the Document Settings default and can be changed here for this print run.
 */
export function LocationLabelsPage() {
  const location = useLocation()
  // Read once: the router state stays the same for this page visit.
  const [binIds] = useState(() => (location.state as { binIds?: string[] } | null)?.binIds ?? [])

  const loadData = useCallback(async () => {
    const [bins, settings] = await Promise.all([locationService.getBins(binIds), documentSettingsService.get()])
    return { bins, defaultSize: settings.barcode.labelSize }
  }, [binIds])
  const { data, error, reload } = useAsync(loadData)
  const [size, setSize] = useState<LabelSize | null>(null)
  const labelSize = size ?? data?.defaultSize ?? '50x25'

  const backLink = (
    <ButtonLink to={PATHS.companyLocations} variant="secondary" leftIcon={<ArrowLeft className="size-4" aria-hidden="true" />}>
      Back to locations
    </ButtonLink>
  )

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          breadcrumbs={[COMPANY_CRUMB, { label: 'Zones & Bin Locations', to: PATHS.companyLocations }, { label: 'Print Labels' }]}
          title="Print Location Labels"
          description={
            data
              ? `${data.bins.length} label${data.bins.length === 1 ? '' : 's'} ready. Load sticker labels in your printer and print at 100% scale.`
              : undefined
          }
          actions={
            <>
              {backLink}
              <Button
                leftIcon={<Printer className="size-4" aria-hidden="true" />}
                disabled={!data?.bins.length}
                onClick={() => window.print()}
              >
                Print
              </Button>
            </>
          }
        />
      </div>

      {binIds.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="No bins selected"
          message="Choose bins on the Locations page, then select Print Labels."
          action={backLink}
        />
      ) : error && !data ? (
        <ErrorState message={error} onRetry={reload} />
      ) : !data ? (
        <LoadingState label="Preparing labels…" />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-3 print:hidden">
            <label htmlFor="label-size" className="text-label-md text-on-surface-variant">
              Label size
            </label>
            <SelectInput
              id="label-size"
              className="w-auto"
              options={toOptions(LABEL_SIZE_LABELS)}
              value={labelSize}
              onChange={(event) => setSize(event.target.value as LabelSize)}
            />
          </div>
          <div className="flex flex-wrap gap-3 rounded-lg bg-surface-low p-4 print:gap-1 print:bg-white print:p-0">
            {data.bins.map((bin) => (
              <BarcodeLabel key={bin.id} size={labelSize} value={bin.code} heading={`${bin.warehouseCode} • ${bin.zoneName}`} />
            ))}
          </div>
        </>
      )}
    </>
  )
}
