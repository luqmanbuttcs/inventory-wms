import { z } from 'zod'

/** Rules for the Document & Notification Settings form. */
const whole = (label: string, min: number, max: number) =>
  z.coerce
    .number<string | number>({ error: `${label} must be a number.` })
    .int(`${label} must be a whole number.`)
    .min(min, `${label} must be at least ${min}.`)
    .max(max, `${label} can be at most ${max}.`)

export const templateSchema = z.object({
  documentType: z.enum(['purchase_order', 'sales_invoice', 'delivery_note', 'goods_receipt']),
  layout: z.enum(['standard', 'compact', 'detailed']),
  paperSize: z.enum(['A4', 'A5', 'thermal_80mm']),
  showLogo: z.boolean(),
  showTaxNumbers: z.boolean(),
  showSignature: z.boolean(),
  terms: z.string().trim().max(300, 'Keep the terms under 300 characters.'),
  footerNote: z.string().trim().max(120, 'Keep the footer under 120 characters.'),
})

export const documentSettingsSchema = z.object({
  templates: z.array(templateSchema),
  barcode: z.object({
    symbology: z.enum(['CODE128', 'EAN13']),
    labelSize: z.enum(['50x25', '75x50', '100x150']),
    showProductName: z.boolean(),
    showPrice: z.boolean(),
  }),
  alerts: z.object({
    lowStockTrigger: z.enum(['at_reorder_point', 'above_reorder_point_10']),
    expiryWarningDays: whole('Expiry warning', 1, 365),
    autoQuarantineExpired: z.boolean(),
  }),
  notifications: z.array(
    z.object({
      event: z.enum([
        'critical_stockout',
        'po_approval',
        'low_stock',
        'expiry_warning',
        'daily_digest',
        'supplier_overdue',
        'customer_payment_due',
      ]),
      email: z.boolean(),
      inApp: z.boolean(),
      sms: z.boolean(),
    }),
  ),
  reminders: z.object({
    supplierOverdueEveryHours: whole('Reminder interval', 1, 168),
    customerPaymentDaysBefore: whole('Days before due', 0, 60),
    dailyDigestTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Pick a time.'),
  }),
})

export type DocumentSettingsInput = z.input<typeof documentSettingsSchema>
export type DocumentSettingsValues = z.output<typeof documentSettingsSchema>
