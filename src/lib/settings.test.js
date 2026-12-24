import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { CURRENCIES, applyTaxes, loadSettings, saveSettings } from './settings.js'

const defaults = { lang: 'en', unitSystem: 'imperial', currency: 'CAD', taxes: { isActivated: false, value: 0 } }

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

test('lists the currencies', () => {
  expect(CURRENCIES).toEqual(['CAD', 'EUR', 'GBP', 'RUB', 'USD', 'JPY', 'CNY'])
})

test('gives the defaults on first launch, in the browser language', () => {
  expect(loadSettings()).toEqual(defaults)
  vi.spyOn(navigator, 'language', 'get').mockReturnValue('fr-CA')
  expect(loadSettings().lang).toBe('fr')
})

test('keeps the other defaults around a partial stored value', () => {
  localStorage.setItem('twwt-settings', '{"currency":"EUR","taxes":{"value":"15"}}')
  expect(loadSettings()).toEqual({ ...defaults, currency: 'EUR', taxes: { isActivated: false, value: '15' } })
})

test('saves under the settings key', () => {
  const settings = { ...defaults, unitSystem: 'metric' }
  saveSettings(settings)
  expect(JSON.parse(localStorage.getItem('twwt-settings'))).toEqual(settings)
  expect(loadSettings()).toEqual(settings)
})

test('applies taxes only when activated, unrounded', () => {
  expect(applyTaxes(10.01, { isActivated: true, value: '15' })).toBe(10.01 * 1.15)
  expect(applyTaxes(10, { isActivated: true, value: '' })).toBe(10)
  expect(applyTaxes(10, { isActivated: false, value: 15 })).toBe(10)
})

test('does not round the tax rate', () => {
  expect(applyTaxes(1000, { isActivated: true, value: '14.975' })).toBeCloseTo(1149.75, 6)
})
