import { detectLanguage } from './i18n.js'
import { parseNumber } from './numbers.js'
import { loadData, saveData } from './storage.js'

export const CURRENCIES = ['CAD', 'EUR', 'GBP', 'RUB', 'USD', 'JPY', 'CNY']

function createDefaults() {
  return {
    lang: detectLanguage(navigator.language),
    unitSystem: 'imperial',
    currency: 'CAD',
    taxes: { isActivated: false, value: 0 },
  }
}

export function loadSettings() {
  const defaults = createDefaults()
  const stored = loadData('settings', {})
  return { ...defaults, ...stored, taxes: { ...defaults.taxes, ...stored.taxes } }
}

export function saveSettings(settings) {
  saveData('settings', settings)
}

export function applyTaxes(total, taxes) {
  if (!taxes.isActivated) return total
  return total * (1 + parseNumber(taxes.value) / 100)
}
