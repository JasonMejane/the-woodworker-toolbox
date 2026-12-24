import { describe, it, expect } from 'vitest'
import { solveTriangle } from './solveTriangle.js'

const solve = (inputs) => solveTriangle({ a: 0, b: 0, c: 0, x: 0, y: 0, ...inputs })

describe('solveTriangle', () => {
  it.each([[{}], [{ x: 30 }], [{ y: 30 }], [{ x: 50, y: 50 }], [{ a: 3 }], [{ b: 3 }], [{ c: 3 }]])('gives nothing for %o', (inputs) => {
    expect(solve(inputs)).toBeNull()
  })

  it.each([
    [
      { a: 3, b: 4 },
      { c: 5, x: 53.13, y: 36.87 },
    ],
    [{ a: 100, x: 1 }, { b: 1.75 }],
    [{ c: 100, x: 1 }, { b: 1.75 }],
    [{ b: 100, x: 89 }, { a: 1.75 }],
    [
      { a: 10, x: 30 },
      { b: 5.77, c: 11.55, y: 60 },
    ],
    [
      { b: 10, x: 30 },
      { a: 17.32, c: 20 },
    ],
    [
      { c: 10, x: 30 },
      { a: 8.66, b: 5 },
    ],
    [{ a: 0.1, c: 0.11 }, { x: 24.62 }],
    [
      { b: 3, c: 5 },
      { a: 4, x: 36.87, y: 53.13 },
    ],
    [{ a: 1, b: 8 }, { y: 7.13 }],
    [
      { a: 10, y: 33.3 },
      { x: 56.7, y: 33.3 },
    ],
    [
      { a: 3, x: 53.13, y: 36.87 },
      { b: 4, c: 5 },
    ],
    [{ a: 3, b: 4, c: 9 }, { c: 5 }],
    [
      { a: 3.125, x: 12.345 },
      { a: 3.125, x: 12.345, y: 77.655 },
    ],
    [
      { a: 3.125, b: 4.125 },
      { a: 3.125, b: 4.125 },
    ],
  ])('solves %o', (inputs, expected) => {
    expect(solve(inputs)).toMatchObject(expected)
  })

  it.each([[{ a: 5, c: 3 }], [{ b: 5, c: 5 }], [{ a: 10, x: 95 }], [{ a: 10, x: 90 }], [{ a: 10, y: 90 }], [{ a: 10, y: 95 }]])(
    'finds %o impossible',
    (inputs) => {
      expect(solve(inputs)).toEqual({ error: 'impossible' })
    },
  )

  it('refuses angles that miss 90 by more than 0.01', () => {
    expect(solve({ a: 1, x: 50, y: 50 })).toEqual({ error: 'angles' })
    expect(solve({ a: 1, x: 50.02, y: 40 })).toEqual({ error: 'angles' })
    expect(solve({ a: 1, x: 50.01, y: 40 })).toMatchObject({ x: 50.01, y: 39.99 })
  })
})
