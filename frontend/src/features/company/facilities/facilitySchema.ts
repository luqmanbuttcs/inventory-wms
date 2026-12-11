import { z } from 'zod'
import { companyProfileSchema } from '@/features/registration/registrationSchemas'

/** Rules for the Add/Edit Warehouse or Branch form. */
export const facilitySchema = z
  .object({
    kind: z.enum(['warehouse', 'branch']),
    code: z
      .string()
      .trim()
      .min(1, 'Code is required.')
      .regex(/^[A-Za-z0-9-]{3,16}$/, 'Use 3–16 letters, numbers or hyphens, e.g. WH-LHE-02.'),
    name: z.string().trim().min(3, 'Name is required.').max(60, 'Keep the name under 60 characters.'),
    type: z.enum(['primary_warehouse', 'regional_warehouse', 'cold_storage', 'sales_branch', 'distribution_branch'], {
      error: 'Select a type.',
    }),
    address: z.string().trim().min(8, 'Enter the full address.'),
    city: z.string().trim().min(2, 'City is required.'),
    province: z.string().min(1, 'Select a province.'),
    phone: companyProfileSchema.shape.contactNumber,
    managerId: z.string(),
    openingHours: z.string().trim().max(60, 'Keep it short, e.g. Mon–Sat, 08:00–20:00.'),
    supplyWarehouseId: z.string(),
  })
  // A branch must say which warehouse supplies it.
  .refine((values) => values.kind === 'warehouse' || values.supplyWarehouseId !== '', {
    path: ['supplyWarehouseId'],
    message: 'Select the warehouse that supplies this branch.',
  })

export type FacilityFormValues = z.infer<typeof facilitySchema>
