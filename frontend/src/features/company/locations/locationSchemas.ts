import { z } from 'zod'

/** Shared rules for the rack, bin and bulk-creation forms. Number inputs give text, so values are converted. */
export const wholeNumber = (label: string, min: number, max: number) =>
  z.coerce
    .number<string | number>({ error: `${label} must be a number.` })
    .int(`${label} must be a whole number.`)
    .min(min, `${label} must be at least ${min}.`)
    .max(max, `${label} can be at most ${max}.`)

export const BIN_TYPES = ['storage', 'picking', 'bulk', 'receiving', 'staging', 'quarantine'] as const

export const rackSchema = z.object({
  zoneId: z.string().min(1, 'Select a zone.'),
  rackNumber: wholeNumber('Rack number', 1, 99),
  levels: wholeNumber('Shelf levels', 1, 12),
})

export const binSchema = z.object({
  rackId: z.string().min(1, 'Select a rack.'),
  binNumber: wholeNumber('Bin number', 1, 99),
  type: z.enum(BIN_TYPES),
  capacityUnits: wholeNumber('Capacity', 1, 100_000),
})

export const bulkBinSchema = z
  .object({
    zoneId: z.string().min(1, 'Select a zone.'),
    rackFrom: wholeNumber('First rack', 1, 99),
    rackTo: wholeNumber('Last rack', 1, 99),
    binsPerRack: wholeNumber('Bins per rack', 1, 50),
    levels: wholeNumber('Shelf levels', 1, 12),
    type: z.enum(BIN_TYPES),
    capacityUnits: wholeNumber('Capacity', 1, 100_000),
  })
  .refine((values) => values.rackTo >= values.rackFrom, {
    path: ['rackTo'],
    message: 'The last rack must be the same as or after the first.',
  })
  .refine((values) => (values.rackTo - values.rackFrom + 1) * values.binsPerRack <= 500, {
    path: ['binsPerRack'],
    message: 'Create at most 500 bins at a time.',
  })
