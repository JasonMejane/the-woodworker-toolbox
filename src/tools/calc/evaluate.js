const SIGNS = { '+': 1, '-': -1 }
const OPERATORS = { '*': (left, right) => left * right, '/': (left, right) => left / right }

const toRadians = (degrees) => (degrees * Math.PI) / 180
const toDegrees = (radians) => (radians * 180) / Math.PI

// Math.sin(Math.PI) is not 0, so right angles are looked up.
function useDegrees(compute, rightAngleValues) {
  return (degrees) => (degrees % 90 === 0 ? rightAngleValues[(((degrees / 90) % 4) + 4) % 4] : compute(toRadians(degrees)))
}

const FUNCTIONS = {
  '(': (value) => value,
  '√(': Math.sqrt,
  'sin(': useDegrees(Math.sin, [0, 1, 0, -1]),
  'cos(': useDegrees(Math.cos, [1, 0, -1, 0]),
  'tan(': useDegrees(Math.tan, [0, Infinity, 0, Infinity]),
  'asin(': (value) => toDegrees(Math.asin(value)),
  'acos(': (value) => toDegrees(Math.acos(value)),
  'atan(': (value) => toDegrees(Math.atan(value)),
}

function createReader(tokens) {
  let position = 0
  let powerEnd = null
  return {
    peek: () => tokens[position],
    previous: () => tokens[position - 1],
    take: () => tokens[position++],
    isDone: () => position === tokens.length,
    markPowerEnd: () => (powerEnd = position),
    isAfterPower: () => position === powerEnd,
  }
}

// Checked at every step because NaN ** 0 is 1.
function requireNumber(value) {
  if (Number.isNaN(value)) throw new Error('not a number')
  return value
}

function requireToken(reader, token) {
  if (reader.take() !== token) throw new Error(`expected ${token}`)
}

function readNumber(reader) {
  let text = ''
  while (/^[0-9.]$/.test(reader.peek())) text += reader.take()
  return requireNumber(Number(text || NaN))
}

function readGroup(reader) {
  const apply = FUNCTIONS[reader.take()]
  const inner = readSum(reader)
  requireToken(reader, ')')
  return requireNumber(apply(inner))
}

function readPrimary(reader) {
  if (reader.peek() in FUNCTIONS) return readGroup(reader)
  if (reader.peek() !== 'π') return readNumber(reader)
  reader.take()
  return Math.PI
}

function readSigned(reader, readOperand) {
  if (reader.peek() in SIGNS) return SIGNS[reader.take()] * readSigned(reader, readOperand)
  return readOperand(reader)
}

function readPower(reader) {
  const base = readPrimary(reader)
  if (reader.peek() !== '^') return base
  reader.take()
  const power = requireNumber(base ** readSigned(reader, readPower))
  reader.markPowerEnd()
  return power
}

function readPercent(reader) {
  let value = readPower(reader)
  while (reader.peek() === '%') {
    reader.take()
    value /= 100
  }
  return value
}

const isImpliedProduct = (reader) => reader.peek() === '(' && (reader.previous() === ')' || reader.isAfterPower())

function readTerm(reader) {
  let value = readSigned(reader, readPercent)
  let isPercent = reader.previous() === '%'
  while (reader.peek() in OPERATORS || isImpliedProduct(reader)) {
    const operator = reader.peek() === '(' ? '*' : reader.take()
    value = OPERATORS[operator](value, readSigned(reader, readPercent))
    isPercent = false
  }
  return { value, isPercent }
}

function readSum(reader) {
  let total = readTerm(reader).value
  while (reader.peek() in SIGNS) {
    const sign = SIGNS[reader.take()]
    const { value, isPercent } = readTerm(reader)
    total += sign * (isPercent ? total * value : value)
  }
  return requireNumber(total)
}

export function evaluate(tokens) {
  const reader = createReader(tokens)
  try {
    const value = readSum(reader)
    return reader.isDone() ? value : null
  } catch {
    return null
  }
}

export function formatResult(value) {
  return String(Number(value.toPrecision(15)))
}
