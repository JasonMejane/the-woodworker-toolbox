const createKey = (kind) => (key, label, extra) => ({ key, label: label ?? key, kind, ...extra })
const scientific = createKey('function')
const operator = createKey('operator')
const digit = createKey('digit')

// Seven per row, in the order of the Android app.
export const KEYS = [
  createKey('clear')('C', 'C', { nameKey: 'tools.calc.clear', column: 5 }),
  createKey('backspace')('⌫', '⌫', { nameKey: 'tools.calc.backspace', column: 7 }),
  scientific('atan(', 'tan⁻¹'),
  scientific('tan(', 'tan'),
  operator('√(', '√'),
  operator('/'),
  digit('7'),
  digit('8'),
  digit('9'),
  scientific('asin(', 'sin⁻¹'),
  scientific('sin(', 'sin'),
  operator('^', 'xⁿ', { nameKey: 'tools.calc.power' }),
  operator('*'),
  digit('4'),
  digit('5'),
  digit('6'),
  scientific('acos(', 'cos⁻¹'),
  scientific('cos(', 'cos'),
  operator(')'),
  operator('-'),
  digit('1'),
  digit('2'),
  digit('3'),
  scientific('%'),
  scientific('π'),
  operator('('),
  operator('+'),
  digit('0'),
  digit('.'),
  createKey('equals')('='),
]
