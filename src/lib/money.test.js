import { expect, test } from 'vitest'
import { currencySymbol, formatMoney } from './money.js'

test('formats with cents rounded the decimal way', () => {
  expect(formatMoney(1.005, 'CAD')).toBe('$1.01')
  expect(formatMoney(1234.5, 'USD')).toBe('$1,234.50')
})

test('shows yen without decimals', () => {
  expect(formatMoney(1234, 'JPY')).toBe('¥1,234')
})

test('gives the narrow symbol of every currency', () => {
  const symbols = ['CAD', 'EUR', 'GBP', 'RUB', 'USD', 'JPY', 'CNY'].map(currencySymbol)
  expect(symbols).toEqual(['$', '€', '£', '₽', '$', '¥', '¥'])
})
