import { roundTo2 } from '../../lib/numbers.js'

// Formulas and rounding order are the Android app's, except the tally total: it sums the rounded costs shown.
export function computeBoardFeet({ thickness, width, length, lengthUnit }) {
  const lengthInInches = length * (lengthUnit === 'ft' ? 12 : 1)
  return roundTo2((thickness * width * lengthInInches) / 144)
}

export function computeCost(boardFeet, price) {
  return roundTo2(boardFeet * price)
}

export function computeTallyTotal(tally) {
  return roundTo2(tally.reduce((sum, { bF, price }) => sum + computeCost(bF, price), 0))
}
