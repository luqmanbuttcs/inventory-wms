import { z } from 'zod'

/** Validation for the Create / Edit Plan form (Set 02, screen 6). */

const money = (label: string) =>
  z.coerce
    .number<string | number>({ error: `${label} must be a number.` })
    .int(`${label} must be in whole rupees.`)
    .min(0, `${label} can't be negative.`)

/** A plan limit: a whole number of at least 1, or empty for "unlimited" (stored as null). */
const limit = (label: string) =>
  z
    .union([
      z.literal(''),
      z.coerce.number<string | number>({ error: `${label} must be a number.` }).int(`${label} must be a whole number.`).min(1, `${label} must be at least 1.`),
    ])
    .transform((value) => (value === '' ? null : value))

export const planFormSchema = z
  .object({
    name: z.string().trim().min(2, 'Plan name is required.').max(40, 'Keep the name under 40 characters.'),
    description: z.string().trim().min(5, 'Add a short description.').max(160, 'Keep the description under 160 characters.'),
    monthlyPrice: money('Monthly price'),
    annualPrice: money('Annual price'),
    maxWarehouses: limit('Warehouses'),
    maxBranches: limit('Branches'),
    maxStaffUsers: limit('Staff users'),
    maxProducts: limit('Products'),
    storageGb: z.coerce.number<string | number>().int().min(1, 'Storage must be at least 1 GB.'),
    trialDays: z.coerce.number<string | number>().int().min(0, "Trial days can't be negative.").max(90, 'Trials can be at most 90 days.'),
    features: z.array(
      z.enum([
        'barcode_scanning',
        'multi_warehouse_transfers',
        'batch_expiry_tracking',
        'fbr_einvoicing',
        'partner_portals',
        'api_access',
        'advanced_reports',
        'priority_support',
        'account_manager',
      ]),
    ),
  })
  // Paying yearly should never cost more than paying monthly for 12 months.
  .refine((plan) => plan.annualPrice <= plan.monthlyPrice * 12, {
    message: 'The annual price should not be more than 12 × the monthly price.',
    path: ['annualPrice'],
  })

export type PlanFormInput = z.input<typeof planFormSchema>
export type PlanFormValues = z.output<typeof planFormSchema>
