import { describe, expect, it } from 'vitest'
import { evaluate, formatResult } from './evaluate.js'

const tokenize = (text) => text.match(/a?(sin|cos|tan)\(|√\(|./g) ?? []
const compute = (text) => {
  const value = evaluate(tokenize(text))
  return value === null ? null : formatResult(value)
}

describe('evaluate', () => {
  it.each([
    ['1+(2+3)^2', '26'],
    ['4*(1+2)^2', '36'],
    ['1.5^2', '2.25'],
    ['2^2.5', '5.65685424949238'],
    ['2^-1', '0.5'],
    ['2^+1', '2'],
    ['2^(2)', '4'],
    ['2^3^2', '512'],
    ['-2^2', '-4'],
    ['10^2%', '1'],
    ['5--3', '8'],
    ['+5', '5'],
    ['08+1', '9'],
    ['.5+5.', '5.5'],
    ['100/5%', '2000'],
    ['0.1+0.2', '0.3'],
    ['π', '3.14159265358979'],
  ])('computes %s as %s', (text, expected) => expect(compute(text)).toBe(expected))

  it.each([
    ['200+10%', '220'],
    ['200-10%', '180'],
    ['100+200+10%', '330'],
    ['200+-10%', '180'],
    ['200--10%', '220'],
    ['-200+10%', '-220'],
    ['200+(5+5)%', '220'],
    ['200+50%*2', '201'],
    ['200+2*50%', '201'],
    ['200+(10%)', '200.1'],
    ['200*10%', '20'],
    ['10%', '0.1'],
    ['10%%', '0.001'],
  ])('applies percentages in %s as %s', (text, expected) => expect(compute(text)).toBe(expected))

  it.each([
    ['(2)(3)', '6'],
    ['2^2(3)', '12'],
    ['2^(1)(3)', '6'],
    ['8/(2)(4)', '16'],
    ['10+3^2', '19'],
    ['√(16)+2', '6'],
    ['19.99*3', '59.97'],
    ['1/0', 'Infinity'],
  ])('computes %s as %s', (text, expected) => expect(compute(text)).toBe(expected))

  it.each([
    ['sin(30)', '0.5'],
    ['cos(60)', '0.5'],
    ['asin(0.5)', '30'],
    ['acos(0.5)', '60'],
    ['atan(1)', '45'],
    ['tan(45)', '1'],
    ['sin(180)', '0'],
    ['sin(-90)', '-1'],
    ['cos(90)', '0'],
    ['cos(180)', '-1'],
    ['tan(180)', '0'],
    ['tan(90)', 'Infinity'],
  ])('uses degrees: %s is %s', (text, expected) => expect(compute(text)).toBe(expected))

  it.each([
    '√(9',
    '√(-9)',
    '√(-9)^0',
    '5/0-5/0',
    '(5/0-5/0)^0',
    '(-8)^(1/3)',
    'asin(2)',
    'sin(1/0)',
    '1.2.3',
    '.',
    '.^0',
    '2(3)',
    '(3)2',
    'π2',
    '50%2',
    '2^2%(3)',
    '5*',
    ')',
    '()',
    '',
  ])('rejects "%s"', (text) => expect(compute(text)).toBeNull())

  it.each(['1+2*3', '(1+2)*3', '10-4-3', '100/5/2', '2*(3+4)/7', '-(4-9)*2', '1.5*4-0.25', '((2))+((3*(4-1)))', '7/3', '5*-2'])(
    'matches JavaScript for %s',
    (text) => expect(evaluate(tokenize(text))).toBe(eval(text)),
  )
})
