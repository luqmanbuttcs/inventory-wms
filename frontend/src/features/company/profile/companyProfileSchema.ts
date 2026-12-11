import { z } from 'zod'
import { companyProfileSchema, operationsSchema } from '@/features/registration/registrationSchemas'

/**
 * Company profile rules. Identity fields reuse the registration rules,
 * so a company is validated the same way when it registers and when it edits its profile.
 */
const optionalLink = companyProfileSchema.shape.website

export const profileSchema = z.object({
  identity: z.object({
    name: companyProfileSchema.shape.companyName,
    email: companyProfileSchema.shape.businessEmail,
    phone: companyProfileSchema.shape.contactNumber,
    website: optionalLink,
    address: operationsSchema.shape.address,
    city: companyProfileSchema.shape.city,
    province: z.string().min(1, 'Select a province.'),
    taxNumber: operationsSchema.shape.taxNumber,
  }),
  branding: z.object({
    tagline: z.string().trim().max(80, 'Keep the tagline under 80 characters.'),
    logoDataUrl: z.string(),
    logoFileName: z.string(),
    // STRN (FBR Sales Tax Registration Number) is optional; if given it has 13 digits.
    salesTaxNumber: z
      .string()
      .trim()
      .refine((value) => value === '' || /^\d{13}$/.test(value.replace(/[\s-]/g, '')), 'An STRN has 13 digits, e.g. 3277876112345.'),
    accentColor: z.string().regex(/^#[0-9a-f]{6}$/i, 'Pick a colour.'),
    socialLink: optionalLink,
  }),
})

export type ProfileFormValues = z.infer<typeof profileSchema>
