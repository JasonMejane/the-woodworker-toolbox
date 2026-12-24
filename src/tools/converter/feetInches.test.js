import { describe, it, expect } from 'vitest'
import { parseFeetInches, formatFeetInches } from './feetInches.js'

describe('parseFeetInches', () => {
  it.each([
    ['7 1/2"', 7.5],
    [`5' 7 1/8"`, 67.125],
    ['7-1/2', 7.5],
    [`1'-6"`, 18],
    [`1' - 6"`, 18],
    ['2,5', 2.5],
    ['5’ 7”', 67],
    ['5‘ 7“', 67],
    ['5′ 7″', 67],
    [`5' 7''`, 67],
    [`-5' 7"`, -67],
    ['3 / 4"', 0.75],
    [`5' 7" 1/8`, 67.125],
    ['7 1/2', 7.5],
    [`7 1/2'`, 90],
    [`6' 6' 3"`, 147],
    ['.5', 0.5],
    ['5.', 5],
    ['7in', 7],
    ['7.5in', 7.5],
    ['7 1/2 in', 7.5],
    ['12po', 12],
    ['5ft', 60],
    ['5 pi', 60],
    [`5' 7in`, 67],
    ['5FT 7IN', 67],
    ['5pi 7po', 67],
    ['7–1/2', 7.5],
    ['1ft—6in', 18],
    ['–5in', -5],
    ['+5', 5],
    [' +5 ft', 60],
    ['7 in.', 7],
    ['5 ft. 7 in.', 67],
    ['-5 ft. 7 in.', -67],
    ['5 pi. 7 po.', 67],
    ['7 in. 1/8', 7.125],
    ['1 inch', 1],
    ['5inch', 5],
    ['5 inches', 5],
    ['1 foot 7 Inches', 19],
    ['5 feet 7 inches.', 67],
    ['1 pouce', 1],
    ['5 pouces', 5],
    ['1 pied 7 pouces', 19],
    ['5 PIEDS', 60],
    ['7in.5', 7.5],
    ['5ft.7in', 60.7],
  ])('reads %s as %d inches', (text, inches) => {
    expect(parseFeetInches(text)).toBe(inches)
  })

  it.each([
    '1/0',
    '0/0',
    'abc',
    '',
    '   ',
    '-',
    '-0',
    '-abc',
    `'`,
    `5' "`,
    '5, 6',
    '1e3',
    '1/2/3',
    `5' x`,
    '9'.repeat(400),
    'in',
    '5 min',
    '5 pin',
    '5 inchess',
    '5 foots',
    '5 point',
    '5 in..',
    'inches',
    '5;',
    '+',
    '++5',
  ])('reads %j as 0', (text) => {
    expect(parseFeetInches(text)).toBe(0)
  })
})

describe('formatFeetInches', () => {
  it.each([
    [0, `0' 0"`],
    [67.125, `5' 7 1/8"`],
    [11.999, `1' 0"`],
    [-5, `-0' 5"`],
    [-0.001, `0' 0"`],
    [0.5, `0' 0 1/2"`],
    [-67.125, `-5' 7 1/8"`],
    [1 / 64, `0' 0 1/64"`],
  ])('writes %d as %s', (inches, text) => {
    expect(formatFeetInches(inches)).toBe(text)
  })
})
