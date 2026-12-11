import type { BarcodeSettings } from '@/types/workspace'

/** A sample product used for the label preview and the test print. */
export const SAMPLE_LABEL_PRODUCT = { name: 'Tapal Danedar 190 g', sku: 'TPL-DAN-190', ean: '896400012345', price: 'Rs 520' }

/** Labels for a product, built from the barcode settings (used by the preview here and the test label page). */
export function productLabelProps(settings: BarcodeSettings) {
  const lines = [settings.showProductName && SAMPLE_LABEL_PRODUCT.name, settings.showPrice && SAMPLE_LABEL_PRODUCT.price].filter(
    Boolean,
  ) as string[]
  return {
    size: settings.labelSize,
    symbology: settings.symbology,
    value: settings.symbology === 'EAN13' ? SAMPLE_LABEL_PRODUCT.ean : SAMPLE_LABEL_PRODUCT.sku,
    lines,
  }
}
