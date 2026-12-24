import { describe, it, expect } from 'vitest'
import { solveSpacing } from './solveSpacing.js'

const solve = (length, width, count, maxGap) => solveSpacing({ length, width, count, maxGap })

describe('solveSpacing', () => {
  it.each([
    [null, 1, 1, null],
    [10, null, 1, null],
    [10, 1, null, null],
    [0, 1, 1, null],
    [10, -1, 1, null],
    [10, 1, -1, 0],
  ])('waits for usable values (%s, %s, %s, %s)', (...values) => {
    expect(solve(...values)).toBeNull()
  })

  it.each([
    ['max gap', null, 4],
    ['count', 17, null],
  ])('solves from a %s', (_kind, count, maxGap) => {
    const solved = solve(96, 1.5, count, maxGap)
    expect(solved).toMatchObject({ gap: 3.92, count: 17 })
    expect(solved.centers).toHaveLength(17)
    expect(solved.centers[0]).toBe(4.67)
    expect(solved.centers.at(-1)).toBe(91.33)
  })

  it('lets the max gap win over the count', () => {
    expect(solve(96, 1.5, 3, 4).count).toBe(17)
  })

  it('does not add an element for rounding noise', () => {
    expect(solve(0.8, 0.1, null, 0.2).count).toBe(2)
  })

  it.each([
    [10, 3, 4, null],
    [10, 6, null, 1],
  ])('says when elements do not fit (%s, %s, %s, %s)', (...values) => {
    expect(solve(...values)).toEqual({ error: 'doesNotFit' })
  })

  it('accepts a gap of exactly 0', () => {
    expect(solve(0.3, 0.1, 3, null).gap).toBe(0)
  })

  it('wants a whole count', () => {
    expect(solve(10, 1, 2.5, null)).toEqual({ error: 'wholeNumber' })
  })

  it('needs no element when the max gap covers the length', () => {
    expect(solve(3, 1, null, 4)).toEqual({ gap: 3, count: 0, centers: [] })
  })

  it('accepts exactly 1,000 elements', () => {
    expect(solve(1e9, 1, 1000, null).count).toBe(1000)
  })

  it.each([
    [1e9, 1, null, 1],
    [1e9, 1, 1001, null],
  ])('refuses more than 1,000 elements (%s, %s, %s, %s)', (...values) => {
    expect(solve(...values)).toEqual({ error: 'tooMany' })
  })
})
