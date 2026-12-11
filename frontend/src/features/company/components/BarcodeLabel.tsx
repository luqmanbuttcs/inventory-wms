import { Barcode } from '@/components/ui/Barcode'
import type { BarcodeSymbology, LabelSize } from '@/types/workspace'
import { cn } from '@/utils/cn'

/**
 * One printable sticker label, drawn at its real size in millimetres so it prints 1:1.
 * Used for bin location labels and the test label on the Document Settings page.
 */
const SIZES: Record<LabelSize, { width: string; height: string; barHeight: number; barWidth: number }> = {
  '50x25': { width: '50mm', height: '25mm', barHeight: 34, barWidth: 1.2 },
  '75x50': { width: '75mm', height: '50mm', barHeight: 70, barWidth: 1.6 },
  '100x150': { width: '100mm', height: '150mm', barHeight: 140, barWidth: 2.2 },
}

interface BarcodeLabelProps {
  size: LabelSize
  value: string
  symbology?: BarcodeSymbology
  /** Small text above the barcode, e.g. "WH-LHE-01 • Zone A". */
  heading?: string
  /** Extra lines below, e.g. a product name or price. */
  lines?: string[]
}

export function BarcodeLabel({ size, value, symbology = 'CODE128', heading, lines = [] }: BarcodeLabelProps) {
  const dimensions = SIZES[size]
  return (
    <div
      style={{ width: dimensions.width, height: dimensions.height }}
      className={cn(
        'flex shrink-0 break-inside-avoid flex-col items-center justify-center gap-0.5 overflow-hidden rounded-sm border border-dashed border-outline bg-white p-1.5 text-center text-black',
        'print:rounded-none print:border-solid print:border-black/20',
      )}
    >
      {heading && <p className={cn('w-full truncate font-semibold', size === '50x25' ? 'text-[8px]' : 'text-xs')}>{heading}</p>}
      <Barcode value={value} format={symbology} height={dimensions.barHeight} barWidth={dimensions.barWidth} className="max-w-full" />
      {lines.map((line) => (
        <p key={line} className={cn('w-full truncate', size === '50x25' ? 'text-[8px]' : 'text-xs')}>
          {line}
        </p>
      ))}
    </div>
  )
}
