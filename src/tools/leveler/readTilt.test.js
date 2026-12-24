import { describe, it, expect } from 'vitest'
import { readTilt } from './readTilt.js'

describe('readTilt', () => {
  it.each([0, 1, 44, 46, 89, 91, 179, 181])('is level at %d and its negative', (beta) => {
    expect(readTilt(beta).isLevel).toBe(true)
    expect(readTilt(-beta).isLevel).toBe(true)
  })

  it.each([1.1, 43.9, 46.1, 88.9, 91.1, 178.9, 181.1])('is not level at %d or its negative', (beta) => {
    expect(readTilt(beta).isLevel).toBe(false)
    expect(readTilt(-beta).isLevel).toBe(false)
  })

  it('rounds to one decimal before judging', () => {
    expect(readTilt(1.04)).toEqual({ angle: 1, isLevel: true })
    expect(readTilt(-12.36)).toEqual({ angle: -12.4, isLevel: false })
  })
})
