import { describe, it, expect } from 'vitest'
import { findSpecies, saveSpecies } from './species.js'

const list = [
  { name: 'Oak', price: 5 },
  { name: 'Maple', price: 7 },
]

describe('findSpecies', () => {
  it('ignores case and outer spaces', () => {
    expect(findSpecies(list, ' oAK ')).toBe(list[0])
  })

  it('finds nothing for an unknown or empty name', () => {
    expect(findSpecies(list, 'Ash')).toBeUndefined()
    expect(findSpecies(list, '')).toBeUndefined()
    expect(findSpecies([], 'Oak')).toBeUndefined()
  })
})

describe('saveSpecies', () => {
  it('replaces the same species in place, in a new list', () => {
    expect(saveSpecies(list, { name: ' oak ', price: 6 })).toEqual([{ name: 'oak', price: 6 }, list[1]])
    expect(list[0].price).toBe(5)
  })

  it('appends a new species', () => {
    expect(saveSpecies(list, { name: 'Ash', price: 3 })).toEqual([...list, { name: 'Ash', price: 3 }])
  })
})
