import { describe, it, expect } from 'vitest'
import { computeBoardFeet, computeCost, computeTallyTotal } from './boardFoot.js'

describe('computeBoardFeet', () => {
  it('converts a length in feet', () => {
    expect(computeBoardFeet({ thickness: 1, width: 6, length: 8, lengthUnit: 'ft' })).toBe(4)
  })

  it('takes a length in inches as is', () => {
    expect(computeBoardFeet({ thickness: 1, width: 6, length: 96, lengthUnit: 'in' })).toBe(4)
  })

  it('rounds the feet before the cost', () => {
    const feet = computeBoardFeet({ thickness: 1, width: 5, length: 7, lengthUnit: 'in' })
    expect(feet).toBe(0.24)
    expect(computeCost(feet, 10)).toBe(2.4)
  })
})

describe('computeTallyTotal', () => {
  it('sums feet times price, rounded', () => {
    expect(
      computeTallyTotal([
        { bF: 0.1, price: 1 },
        { bF: 0.2, price: 1 },
      ]),
    ).toBe(0.3)
  })

  it('is 0 for an empty tally', () => {
    expect(computeTallyTotal([])).toBe(0)
  })
})
