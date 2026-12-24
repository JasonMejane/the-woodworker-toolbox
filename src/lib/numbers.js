export function parseNumber(value) {
  return parseFloat(value) || 0
}

export function roundTo2(value) {
  return Math.round(value * 100) / 100
}
