import { roundTo2 } from '../../lib/numbers.js'

const MAX_ELEMENTS = 1000
// Keeps floating-point noise from adding an element or refusing an exact fit.
const MARGIN = 1e-9

function hasInputs({ length, width, count, maxGap }) {
  return [length > 0, width > 0, count > 0 || maxGap > 0].every(Boolean)
}

function countForMaxGap({ length, width, maxGap }) {
  return Math.max(0, Math.ceil((length - maxGap) / (width + maxGap) - MARGIN))
}

function findError({ length, width }, count) {
  if (!Number.isInteger(count)) return 'wholeNumber'
  if (count > MAX_ELEMENTS) return 'tooMany'
  if (count * width > length + MARGIN) return 'doesNotFit'
  return null
}

function layOut({ length, width }, count) {
  const gap = Math.max(0, (length - count * width) / (count + 1))
  const centers = Array.from({ length: count }, (_, index) => roundTo2(gap + width / 2 + index * (gap + width)))
  return { gap: roundTo2(gap), count, centers }
}

export function solveSpacing(inputs) {
  if (!hasInputs(inputs)) return null
  const count = inputs.maxGap > 0 ? countForMaxGap(inputs) : inputs.count
  const error = findError(inputs, count)
  return error ? { error } : layOut(inputs, count)
}
