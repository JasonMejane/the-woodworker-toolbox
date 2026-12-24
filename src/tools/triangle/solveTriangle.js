import { roundTo2 } from '../../lib/numbers.js'

const RADIANS_PER_DEGREE = Math.PI / 180
const impossible = { error: 'impossible' }

const removeFloatNoise = (value) => Number(value.toPrecision(12))

function missesRightAngle(x, y) {
  return x > 0 && y > 0 && Math.abs(removeFloatNoise(x + y - 90)) > 0.01
}

function solveFromA(a, angle) {
  return { a, b: roundTo2(a * Math.tan(angle)), c: roundTo2(a / Math.cos(angle)) }
}

function solveFromB(b, angle) {
  return { a: roundTo2(b / Math.tan(angle)), b, c: roundTo2(b / Math.sin(angle)) }
}

function solveFromC(c, angle) {
  return { a: roundTo2(c * Math.cos(angle)), b: roundTo2(c * Math.sin(angle)), c }
}

function solveSides({ a, b, c }, angle) {
  if (a) return solveFromA(a, angle)
  if (b) return solveFromB(b, angle)
  return solveFromC(c, angle)
}

const isAcute = (angle) => angle > 0 && angle < 90

function solveFromAngle(inputs) {
  const { x, y } = inputs
  const first = x || removeFloatNoise(90 - y)
  if (!isAcute(first)) return impossible
  const sides = solveSides(inputs, first * RADIANS_PER_DEGREE)
  return { ...sides, x: first, y: x ? removeFloatNoise(90 - x) : y }
}

function addAngles(sides, exactA, exactB) {
  const x = roundTo2(Math.atan2(exactB, exactA) / RADIANS_PER_DEGREE)
  return { ...sides, x, y: removeFloatNoise(90 - x) }
}

function solveFromLegs(a, b) {
  return addAngles({ a, b, c: roundTo2(Math.hypot(a, b)) }, a, b)
}

function solveFromHypotenuse({ a, b, c }) {
  const leg = a || b
  if (c <= leg) return impossible
  const other = Math.sqrt(c * c - leg * leg)
  if (a) return addAngles({ a, b: roundTo2(other), c }, a, other)
  return addAngles({ a: roundTo2(other), b, c }, other, b)
}

function solveFromOneLeg(inputs, c) {
  const hasLegAndHypotenuse = c > 0 && (inputs.a || inputs.b) > 0
  return hasLegAndHypotenuse ? solveFromHypotenuse(inputs) : null
}

function solveFromSides(inputs) {
  const { a, b, c } = inputs
  if (a && b) return solveFromLegs(a, b)
  return solveFromOneLeg(inputs, c)
}

/** Right triangle, c the hypotenuse, x the angle between a and c. Inputs are absolute numbers, 0 = not given. */
export function solveTriangle(inputs) {
  const { a, b, c, x, y } = inputs
  const hasSide = [a, b, c].some(Boolean)
  if (!hasSide) return null
  if (missesRightAngle(x, y)) return { error: 'angles' }
  const solve = x + y > 0 ? solveFromAngle : solveFromSides
  return solve(inputs)
}
