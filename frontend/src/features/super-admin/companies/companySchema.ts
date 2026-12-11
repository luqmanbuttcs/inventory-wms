import { z } from 'zod'
import { companyProfileSchema, operationsSchema } from '@/features/registration/registrationSchemas'
import { SLUG_PATTERN } from '@/utils/slug'

/**
 * Validation for the Add / Edit Company form (Set 02, screen 4).
 * Rules shared with the public registration form are reused from there,
 * so an email or phone number is checked the same way everywhere.
 */
const profile = companyProfileSchema.shape
const operations = operationsSchema.shape

/** Number inputs give text; convert to a whole number of at least `min`. */
const count = (label: string, min = 0) =>
  z.coerce
    .number<string | number>({ error: `${label} must be a number.` })
    .int(`${label} must be a whole number.`)
    .min(min, `${label} must be at least ${min}.`)

const warehouseSchema = z.object({
  code: z
    .string()
    .trim()
    .min(2, 'Code is required.')
    .regex(/^[A-Z0-9-]+$/, 'Use capital letters, numbers and hyphens.'),
  name: z.string().trim().min(2, 'Name is required.'),
  city: z.string().trim().min(2, 'City is required.'),
  type: z.enum(['primary', 'regional']),
  isActive: z.boolean(),
})

export const companyFormSchema = z
  .object({
    name: profile.companyName,
    slug: z
      .string()
      .trim()
      .min(3, 'Workspace name must be at least 3 characters.')
      .max(40, 'Keep the workspace name under 40 characters.')
      .regex(SLUG_PATTERN, 'Use lower-case letters, numbers and single hyphens only.'),
    businessType: profile.businessType,
    email: profile.businessEmail,
    phone: profile.contactNumber,
    website: profile.website,
    address: operations.address,
    city: profile.city,
    province: z.string(),
    country: profile.country,
    taxNumber: operations.taxNumber,
    owner: z.object({
      fullName: operations.ownerName,
      title: operations.ownerTitle,
      email: operations.ownerEmail,
      phone: profile.contactNumber,
    }),
    planId: z.string().min(1, 'Select a subscription plan.'),
    billingCycle: z.enum(['monthly', 'annual']),
    branchCount: count('Branches', 1),
    staffCount: count('Staff users', 1),
    productCount: count('Products'),
    warehouses: z.array(warehouseSchema).min(1, 'Add at least one warehouse.'),
  })
  // Cross-field checks: one primary warehouse, and no repeated codes.
  .refine((values) => values.warehouses.filter((warehouse) => warehouse.type === 'primary').length === 1, {
    message: 'Mark exactly one warehouse as Primary.',
    path: ['warehouses'],
  })
  .refine((values) => new Set(values.warehouses.map((warehouse) => warehouse.code)).size === values.warehouses.length, {
    message: 'Each warehouse needs a different code.',
    path: ['warehouses'],
  })

export type CompanyFormInput = z.input<typeof companyFormSchema>
export type CompanyFormValues = z.output<typeof companyFormSchema>
