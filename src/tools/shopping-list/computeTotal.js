import { parseNumber } from '../../lib/numbers.js'

// 0 is a real quantity; only a missing, unreadable or negative one means "one".
function parseQuantity(value) {
  const quantity = parseFloat(value)
  return quantity >= 0 ? quantity : 1
}

export function computeTotal(items) {
  return items.reduce((total, { price, qty }) => total + parseNumber(price) * parseQuantity(qty), 0)
}
