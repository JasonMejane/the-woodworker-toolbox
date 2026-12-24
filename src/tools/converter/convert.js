import { roundTo2 } from '../../lib/numbers.js'
import { formatFeetInches } from './feetInches.js'

const MM_PER_INCH = 25.4

function describeLength(inches, millimeters) {
  return { inches: Math.round(inches * 1000) / 1000, feetInches: formatFeetInches(inches), millimeters }
}

export function convertInches(inches) {
  return describeLength(inches, roundTo2(inches * MM_PER_INCH))
}

export function convertMillimeters(mm) {
  const millimeters = roundTo2(mm)
  return describeLength(millimeters / MM_PER_INCH, millimeters)
}
