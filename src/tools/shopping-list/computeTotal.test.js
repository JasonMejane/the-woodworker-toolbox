import { describe, it, expect } from 'vitest'
import { computeTotal } from './computeTotal.js'

const row = (price, qty, checked = false) => ({ name: 'item', price, qty, checked })

describe('computeTotal', () => {
  it.each([
    ['empty quantity counts as 1', [row(5, null)], 5],
    ['quantity 0 costs nothing', [row(5, 0)], 0],
    ['rows are added up', [row(5, 2), row(5, ''), row(5, undefined), row(5, null)], 25],
    ['negative quantity counts as 1', [row(5, -1)], 5],
    ['unreadable quantity counts as 1', [row(5, 'two')], 5],
    ['negative price is a discount', [row(10, 1), row(-3, 2)], 4],
    ['empty price is 0', [row(null, 3), row('', 3)], 0],
    ['numbers stored as text', [row('2.5', '4'), row('5', '0')], 10],
    ['checked rows are included', [row(5, 1, true), row(5, 1)], 10],
    ['no rows', [], 0],
  ])('%s', (_case, items, total) => {
    expect(computeTotal(items)).toBe(total)
  })

  it('does not round', () => {
    expect(computeTotal([row(0.125, 1)])).toBe(0.125)
  })
})
