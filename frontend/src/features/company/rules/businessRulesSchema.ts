import { z } from 'zod'
import type { BusinessRules } from '@/types/workspace'
import { findUnknownTokens, hasCounterToken } from '@/utils/numbering'

/**
 * Rules for the Numbering, Costing & Approval form.
 * Built from the saved rules so each counter can be checked against its current value
 * (a counter may never go backwards, or document numbers would repeat).
 */
const count = (label: string, min: number, max: number) =>
  z.coerce
    .number<string | number>({ error: `${label} must be a number.` })
    .int(`${label} must be a whole number.`)
    .min(min, `${label} must be at least ${min}.`)
    .max(max, `${label} can be at most ${max.toLocaleString('en-PK')}.`)

const amount = (label: string) => count(label, 0, 1_000_000_000)

export function buildRulesSchema(saved: BusinessRules) {
  return z
    .object({
      numbering: z.array(
        z.object({
          documentType: z.enum([
            'purchase_order',
            'goods_receipt',
            'sales_order',
            'sales_invoice',
            'delivery_note',
            'stock_adjustment',
            'stock_transfer',
          ]),
          pattern: z
            .string()
            .trim()
            .min(3, 'Enter a pattern.')
            .max(30, 'Keep the pattern under 30 characters.')
            .refine(hasCounterToken, 'Include one counter such as {0000}.')
            .refine((pattern) => findUnknownTokens(pattern).length === 0, 'Only {YYYY}, {YY}, {MM} and {0000} are allowed in braces.'),
          nextSequence: count('Next number', 1, 99_999_999),
          resetEvery: z.enum(['never', 'yearly', 'monthly']),
        }),
      ),
      inventory: z.object({
        costingMethod: z.enum(['fifo', 'weighted_average']),
        negativeStockPolicy: z.enum(['block', 'warn', 'allow']),
        safetyStockPercent: count('Safety stock', 0, 100),
        defaultLeadTimeDays: count('Lead time', 1, 180),
        reorderReviewDays: count('Review cycle', 1, 90),
      }),
      approvals: z.object({
        purchaseOfficerLimit: amount('Limit'),
        warehouseManagerLimit: amount('Limit'),
        adjustmentAutoApproveLimit: amount('Limit'),
        salesDiscountApprovalPercent: count('Discount', 0, 100),
        requireTransferApproval: z.boolean(),
      }),
    })
    .superRefine((values, context) => {
      values.numbering.forEach((series, index) => {
        const savedSeries = saved.numbering.find((item) => item.documentType === series.documentType)
        if (savedSeries && series.nextSequence < savedSeries.nextSequence) {
          context.addIssue({
            code: 'custom',
            path: ['numbering', index, 'nextSequence'],
            message: `Can't go below ${savedSeries.nextSequence}: numbers must never repeat.`,
          })
        }
      })
      if (values.approvals.warehouseManagerLimit < values.approvals.purchaseOfficerLimit) {
        context.addIssue({
          code: 'custom',
          path: ['approvals', 'warehouseManagerLimit'],
          message: "Must be at least the Purchase Officer's limit.",
        })
      }
    })
}

export type RulesSchema = ReturnType<typeof buildRulesSchema>
export type RulesFormInput = z.input<RulesSchema>
export type RulesFormValues = z.output<RulesSchema>
