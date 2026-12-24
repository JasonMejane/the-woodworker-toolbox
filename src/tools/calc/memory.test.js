import { describe, expect, it } from 'vitest'
import { addToMemory } from './memory.js'

describe('addToMemory', () => {
  it('puts the newest first and drops the oldest past 15', () => {
    const memory = Array.from({ length: 16 }, (_, index) => index).reduce(addToMemory, [])
    expect(memory).toHaveLength(15)
    expect(memory[0]).toBe(15)
    expect(memory.at(-1)).toBe(1)
  })
})
