import { expect, test } from 'vitest'
import { parseNumber, roundTo2 } from './numbers.js'

test('parseNumber reads numeric text and turns anything else into 0', () => {
  expect(parseNumber('12.5')).toBe(12.5)
  expect(parseNumber(3)).toBe(3)
  expect(parseNumber('')).toBe(0)
  expect(parseNumber('abc')).toBe(0)
  expect(parseNumber(undefined)).toBe(0)
})

test('roundTo2 keeps two decimals', () => {
  expect(roundTo2(1.234)).toBe(1.23)
  expect(roundTo2(1.236)).toBe(1.24)
  expect(roundTo2(5)).toBe(5)
})
