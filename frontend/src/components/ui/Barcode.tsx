import { useEffect, useRef } from 'react'
import JsBarcode from 'jsbarcode'

/**
 * A real, scannable barcode drawn as SVG (by the JsBarcode library).
 *
 *   <Barcode value="A-R02-B08" />                     Code 128 (letters, numbers, dashes)
 *   <Barcode value="896400012345" format="EAN13" />   EAN-13 (12 digits; the check digit is added)
 */
interface BarcodeProps {
  value: string
  format?: 'CODE128' | 'EAN13'
  /** Bar height in px. */
  height?: number
  /** Width of the thinnest bar in px. */
  barWidth?: number
  /** Print the value under the bars. */
  showText?: boolean
  className?: string
}

export function Barcode({ value, format = 'CODE128', height = 40, barWidth = 1.4, showText = true, className }: BarcodeProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const errorRef = useRef<HTMLSpanElement>(null)

  // JsBarcode draws straight into the <svg>, so this effect syncs React with that outside library.
  useEffect(() => {
    const svg = svgRef.current
    const errorText = errorRef.current
    if (!svg || !errorText) return
    try {
      JsBarcode(svg, value, { format, height, width: barWidth, displayValue: showText, margin: 0, fontSize: 12, background: 'transparent' })
      svg.style.display = ''
      errorText.hidden = true
    } catch {
      // e.g. letters in an EAN-13 value: show a message instead of a broken barcode.
      svg.style.display = 'none'
      errorText.hidden = false
    }
  }, [value, format, height, barWidth, showText])

  return (
    <>
      <svg ref={svgRef} role="img" aria-label={`Barcode ${value}`} className={className} />
      <span ref={errorRef} hidden className="text-body-sm text-error">
        "{value}" can't be shown as {format === 'EAN13' ? 'EAN-13 (12 or 13 digits)' : 'Code 128'}.
      </span>
    </>
  )
}
