const SYMBOLS = { '*': '×', '/': '÷' }

export function formatTokens(tokens) {
  return tokens.map((token) => SYMBOLS[token] ?? token).join('')
}

const createKey = (kind) => (key, label, extra) => ({ key, label: label ?? key, kind, ...extra })
const scientific = createKey('function')
const operator = createKey('operator')
const digit = createKey('digit')

// Each inverse function is under its function in six columns, and the groups hold in three.
export const FUNCTION_KEYS = [
  scientific('sin(', 'sin'),
  scientific('cos(', 'cos'),
  scientific('tan(', 'tan'),
  operator('('),
  operator(')'),
  scientific('%'),
  scientific('asin(', 'sin⁻¹'),
  scientific('acos(', 'cos⁻¹'),
  scientific('atan(', 'tan⁻¹'),
  operator('√(', '√'),
  operator('^', 'xⁿ', { nameKey: 'tools.calc.power' }),
  scientific('π'),
]

export const MAIN_KEYS = [
  digit('7'),
  digit('8'),
  digit('9'),
  createKey('clear')('C', 'C', { nameKey: 'tools.calc.clear' }),
  createKey('backspace')('⌫', '⌫', { nameKey: 'tools.calc.backspace' }),
  digit('4'),
  digit('5'),
  digit('6'),
  operator('*', SYMBOLS['*']),
  operator('/', SYMBOLS['/']),
  digit('1'),
  digit('2'),
  digit('3'),
  operator('+'),
  operator('-'),
  digit('0'),
  digit('.'),
  createKey('equals')('='),
]
