import { z } from 'zod'

/**
 * Validation rules for the two registration steps.
 */

export const companyProfileSchema = z.object({
  companyName: z.string().trim().min(2, 'Company legal name is required.').max(120, 'Keep the name under 120 characters.'),
  businessType: z.enum(['wholesaler', 'distributor', 'retailer', 'manufacturer', 'logistics'], {
    error: 'Select your primary business type.',
  }),
  businessEmail: z.string().trim().min(1, 'Business email is required.').pipe(z.email('Enter a valid email address.')),
  contactNumber: z
    .string()
    .trim()
    .min(1, 'Contact number is required.')
    .regex(/^\+?[0-9\s()-]{10,18}$/, 'Enter a valid phone number with country code, e.g. +92 300 1234567.'),
  country: z.string().min(1, 'Select a country.'),
  city: z.string().trim().min(2, 'City is required.'),
  // Optional, but if filled in it must be a web address.
  website: z
    .string()
    .trim()
    .refine((value) => value === '' || /^https?:\/\/\S+\.\S+/.test(value), {
      message: 'Enter a full link starting with http:// or https://',
    }),
})
export type CompanyProfileValues = z.infer<typeof companyProfileSchema>

/** <input type="number"> gives text, so convert it and require a whole number of at least 1. */
const positiveCount = (label: string) =>
  z.coerce
    .number<string | number>({ error: `${label} must be a number.` })
    .int(`${label} must be a whole number.`)
    .min(1, `Enter at least 1 ${label.toLowerCase()}.`)
    .max(999, `${label} looks too large.`)

export const operationsSchema = z.object({
  address: z.string().trim().min(10, 'Enter the full registered address.'),
  logoDataUrl: z.string(),
  logoFileName: z.string(),
  ownerName: z.string().trim().min(2, 'Owner full name is required.'),
  ownerTitle: z.string().trim().min(2, 'Role / title is required.'),
  ownerEmail: z.string().trim().min(1, 'Owner email is required.').pipe(z.email('Enter a valid email address.')),
  warehouseCount: positiveCount('Warehouses'),
  branchCount: positiveCount('Branches'),
  staffRange: z.string().min(1, 'Select your staff size.'),
  skuRange: z.string().min(1, 'Select your approximate product count.'),
  industries: z.array(z.string()).min(1, 'Select at least one industry.'),
  taxNumber: z
    .string()
    .trim()
    .min(1, 'Tax registration number is required.')
    .regex(/^[A-Za-z0-9-]{5,20}$/, 'Use 5–20 letters, numbers or hyphens, e.g. 4219876-3.'),
})
export type OperationsInput = z.input<typeof operationsSchema>
export type OperationsValues = z.output<typeof operationsSchema>
