import { describe, expect, it } from 'vitest'
import { emptyState, pressKey } from './keypad.js'

const press = (...keys) => keys.reduce(pressKey, emptyState())

describe('pressKey', () => {
  it('does not mutate the previous state', () => {
    const state = press('1')
    pressKey(state, '2')
    expect(state.tokens).toEqual(['1'])
  })

  it.each([
    [
      ['2', 'π'],
      ['2', '*', 'π'],
    ],
    [
      ['(', '2', ')', 'sin('],
      ['(', '2', ')', '*', 'sin('],
    ],
    [
      ['2', '√('],
      ['2', '*', '√('],
    ],
    [
      ['2', '('],
      ['2', '('],
    ],
    [
      ['+', 'π'],
      ['+', 'π'],
    ],
  ])('types %j as %j', (keys, tokens) => expect(press(...keys).tokens).toEqual(tokens))

  it('evaluates and keeps the formula', () => {
    expect(press('1', '+', '2', '=')).toEqual({ tokens: ['1', '+', '2'], result: '3', isDone: true, isError: false })
  })

  it('keeps the tokens of an invalid formula and lets it be fixed', () => {
    const failed = press('5', '*', '=')
    expect(failed).toMatchObject({ tokens: ['5', '*'], result: '', isDone: false, isError: true })
    expect(pressKey(failed, '2')).toMatchObject({ tokens: ['5', '*', '2'], isError: false })
  })

  it.each([[['=']], [['1', '=', '=']], [['1', '+', 'C']]])('clears on %j', (keys) => expect(press(...keys)).toEqual(emptyState()))

  it('starts afresh after a success', () => {
    expect(press('1', '=', '2').tokens).toEqual(['2'])
    expect(press('1', '=', 'π').tokens).toEqual(['π'])
  })

  it('keeps editing after backspace', () => {
    expect(press('1', '2', '=', '⌫')).toEqual({ tokens: ['1'], result: '', isDone: false, isError: false })
    expect(press('2', '^', '⌫', '3', '=').result).toBe('23')
  })
})
