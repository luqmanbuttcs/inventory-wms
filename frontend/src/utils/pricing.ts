import type { CurrencyCode, PricingMode, RoundingRule } from '@/types/workspace'

/**
 * Money maths shared by products, orders and invoices.
 * Every amount a customer or supplier sees goes through these functions,
 * so the company's rounding rule and pricing mode are applied the same way everywhere.
 */

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = { PKR: 'Rs', USD: '$', AED: 'AED' }

/** Round an amount using the company's rounding rule. */
export function roundAmount(amount: number, rule: RoundingRule): number {
  switch (rule) {
    case 'whole':
      return Math.round(amount)
    case 'nearest_5':
      return Math.round(amount / 5) * 5
    default:
      // Adding a tiny EPSILON avoids 1.005 rounding down because of floating-point maths.
      return Math.round((amount + Number.EPSILON) * 100) / 100
  }
}

/** "Rs 1,234.50", "$ 12.00" */
export function formatMoney(amount: number, currency: CurrencyCode = 'PKR', rule: RoundingRule = 'two_decimals'): string {
  const decimals = rule === 'two_decimals' ? 2 : 0
  const number = amount.toLocaleString('en-PK', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  return `${CURRENCY_SYMBOLS[currency]} ${number}`
}

export interface LineAmounts {
  /** Amount before tax. */
  net: number
  tax: number
  /** Amount the customer pays. */
  gross: number
}

/**
 * Split a line into net, tax and gross.
 * - Tax-exclusive: the entered price is before tax, so tax is added on top.
 * - Tax-inclusive: the entered price already contains tax, so tax is taken out of it.
 */
export function calculateLine(options: {
  unitPrice: number
  quantity: number
  taxRatePercent: number
  pricingMode: PricingMode
  rounding: RoundingRule
}): LineAmounts {
  const { unitPrice, quantity, taxRatePercent, pricingMode, rounding } = options
  const entered = unitPrice * quantity
  const rate = taxRatePercent / 100

  if (pricingMode === 'inclusive') {
    const gross = roundAmount(entered, rounding)
    const net = roundAmount(gross / (1 + rate), rounding)
    return { net, tax: roundAmount(gross - net, rounding), gross }
  }
  const net = roundAmount(entered, rounding)
  const tax = roundAmount(net * rate, rounding)
  return { net, tax, gross: roundAmount(net + tax, rounding) }
}
