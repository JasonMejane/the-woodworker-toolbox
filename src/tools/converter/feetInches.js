const AMOUNT = /^(\d+(?:\.\d*)?|\.\d+)(?:\/(\d+(?:\.\d*)?|\.\d+))?$/
// A dot before a digit is a decimal point, not the end of an abbreviation.
const INCH_UNITS = /(inch(es)?|in|pouces?|po)(?![a-z])(\.(?!\d))?/gi
const FOOT_UNITS = /(foot|feet|ft|pieds?|pi)(?![a-z])(\.(?!\d))?/gi

function normalizeMarks(text) {
  return text
    .replace(/[’‘′]/g, "'")
    .replace(/[”“″]|''/g, '"')
    .replace(INCH_UNITS, '"')
    .replace(FOOT_UNITS, "'")
    .replace(/[–—]/g, '-')
    .replace(/,(?=\d)/g, '.')
    .replace(/\s*\/\s*/g, '/')
    .trim()
    .replace(/^\+(?=[\d.])/, '')
}

function readAmount(token) {
  const match = AMOUNT.exec(token)
  if (!match) return NaN
  const [, numerator, denominator = 1] = match
  return Number(numerator) / Number(denominator)
}

function readGroup(group, mark) {
  const tokens = group.split(/\s+/).filter(Boolean)
  // A mark with nothing before it is unreadable; an empty tail is not.
  if (mark && tokens.length === 0) return NaN
  const sum = tokens.reduce((total, token) => total + readAmount(token), 0)
  return mark === "'" ? sum * 12 : sum
}

function sumGroups(text) {
  const parts = text.split(/(['"])/)
  let total = 0
  for (let index = 0; index < parts.length; index += 2) total += readGroup(parts[index], parts[index + 1])
  return total
}

export function parseFeetInches(text) {
  const clean = normalizeMarks(text)
  const sign = clean.startsWith('-') ? -1 : 1
  const total = sumGroups(clean.replace(/-/g, ' '))
  // `|| 0` also turns -0 into 0.
  return Number.isFinite(total) ? sign * total || 0 : 0
}

function formatFraction(sixtyFourths) {
  if (sixtyFourths === 0) return ''
  let numerator = sixtyFourths
  let denominator = 64
  while (numerator % 2 === 0) {
    numerator /= 2
    denominator /= 2
  }
  return ` ${numerator}/${denominator}`
}

export function formatFeetInches(inches) {
  const total = Math.round(Math.abs(inches) * 64)
  const sign = inches < 0 && total > 0 ? '-' : ''
  const feet = Math.floor(total / (12 * 64))
  const rest = total % (12 * 64)
  return `${sign}${feet}' ${Math.floor(rest / 64)}${formatFraction(rest % 64)}"`
}
