import type { UnitOfMeasure } from '@/types/workspace'

/**
 * Unit-of-measure conversions (used by products, purchasing and stock counts).
 *
 * Each unit is defined in terms of another: 1 CTN = 12 PCS, 1 PLT = 40 CTN.
 * Following that chain down to the base unit gives the "base factor":
 *   PLT -> 40 × 12 = 480 PCS
 */

/** How many base units one of this unit holds. Returns null if the chain is broken or loops. */
export function baseFactor(unit: UnitOfMeasure, units: UnitOfMeasure[]): number | null {
  let factor = 1
  let current: UnitOfMeasure | undefined = unit
  const seen = new Set<string>()
  while (current) {
    if (seen.has(current.id)) return null // a loop: A defined in B, B defined in A
    seen.add(current.id)
    if (current.referenceUnitId === null) return factor
    factor *= current.factor
    current = units.find((candidate) => candidate.id === current?.referenceUnitId)
  }
  return null
}

/** The base unit at the end of the chain (e.g. PCS for CTN). */
export function baseUnitOf(unit: UnitOfMeasure, units: UnitOfMeasure[]): UnitOfMeasure | undefined {
  let current: UnitOfMeasure | undefined = unit
  const seen = new Set<string>()
  while (current?.referenceUnitId && !seen.has(current.id)) {
    seen.add(current.id)
    current = units.find((candidate) => candidate.id === current?.referenceUnitId)
  }
  return current
}

/** Convert a quantity between two units of the same kind: convertQuantity(2, CTN, PCS) -> 24. */
export function convertQuantity(quantity: number, from: UnitOfMeasure, to: UnitOfMeasure, units: UnitOfMeasure[]): number | null {
  if (from.kind !== to.kind) return null
  const fromFactor = baseFactor(from, units)
  const toFactor = baseFactor(to, units)
  if (fromFactor === null || toFactor === null) return null
  return (quantity * fromFactor) / toFactor
}

/**
 * Units that `unit` may be defined in without creating a loop:
 * same kind, not itself, and not a unit that is (directly or indirectly) defined in it.
 */
export function allowedReferenceUnits(unit: Pick<UnitOfMeasure, 'id' | 'kind'> | null, kind: UnitOfMeasure['kind'], units: UnitOfMeasure[]): UnitOfMeasure[] {
  return units.filter((candidate) => {
    if (candidate.kind !== kind || !candidate.isActive) return false
    if (!unit) return true
    if (candidate.id === unit.id) return false
    // Walk up from the candidate: if we reach `unit`, choosing it would make a loop.
    let current: UnitOfMeasure | undefined = candidate
    const seen = new Set<string>()
    while (current?.referenceUnitId && !seen.has(current.id)) {
      if (current.referenceUnitId === unit.id) return false
      seen.add(current.id)
      current = units.find((item) => item.id === current?.referenceUnitId)
    }
    return true
  })
}
