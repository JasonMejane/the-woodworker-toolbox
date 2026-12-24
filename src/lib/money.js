// en-US also when the app is in French: the Android app showed prices this way
function createFormat(currency) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, currencyDisplay: 'narrowSymbol' })
}

export function formatMoney(value, currency) {
  return createFormat(currency).format(value)
}

export function currencySymbol(currency) {
  return createFormat(currency)
    .formatToParts(0)
    .find((part) => part.type === 'currency').value
}
