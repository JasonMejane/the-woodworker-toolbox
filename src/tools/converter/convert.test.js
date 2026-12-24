import { describe, it, expect } from 'vitest'
import { convertInches, convertMillimeters } from './convert.js'

describe('convertInches', () => {
  it('gives the three forms', () => {
    expect(convertInches(67.125)).toEqual({ inches: 67.125, feetInches: `5' 7 1/8"`, millimeters: 1704.98 })
  })

  it('rounds inches from the unrounded value', () => {
    expect(convertInches(0.1875).inches).toBe(0.188)
  })

  it('takes the nearest 64th from the unrounded length', () => {
    expect(convertInches(0.0394).feetInches).toBe(`0' 0 3/64"`)
  })
})

describe('convertMillimeters', () => {
  it('carries a rounded fraction into feet', () => {
    expect(convertMillimeters(304.78)).toEqual({ inches: 11.999, feetInches: `1' 0"`, millimeters: 304.78 })
  })

  it('rounds the millimetres first', () => {
    expect(convertMillimeters(25.404).millimeters).toBe(25.4)
    expect(convertMillimeters(25.404).inches).toBe(1)
  })
})
