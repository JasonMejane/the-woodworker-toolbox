import { fireEvent, render, screen } from '@testing-library/svelte'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createTranslator } from '../../lib/i18n.js'
import Calculator from './Calculator.svelte'

const t = createTranslator('en')
const renderCalculator = () => render(Calculator, { t, settings: {} })
const button = (name) => screen.getByRole('button', { name })
const press = async (...names) => {
  for (const name of names) await fireEvent.click(button(name))
}
const [display, result] = [0, 1].map((index) => () => screen.getAllByRole('status')[index])
const entries = () => screen.queryAllByRole('listitem')
const stored = () => JSON.parse(localStorage.getItem('twwt-calcMemory'))

describe('Calculator', () => {
  beforeEach(() => {
    localStorage.clear()
    // jsdom has no scrolling.
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('computes from the keypad and remembers the calculation', async () => {
    renderCalculator()
    await press('1', '+', '2', '=')
    expect(display()).toHaveTextContent('1+2_')
    expect(result()).toHaveTextContent('3')
    expect(entries()[0]).toHaveTextContent('1+2 = 3')
    expect(stored()).toEqual([{ tokens: ['1', '+', '2'], result: '3' }])
  })

  it('has every key, and marks degrees', async () => {
    renderCalculator()
    await press('sin', '3', '0', ')', '=')
    expect(result()).toHaveTextContent('0.5')
    await press('Clear', 'cos', 'tan', 'sin⁻¹', 'cos⁻¹', 'tan⁻¹', '√', 'Power', '÷', '×', '-', '(', '%', 'π', '.', '4', '5', '6', '7')
    await press('8', '9', 'Delete last')
    expect(display()).toHaveTextContent('cos(tan(asin(acos(atan(√(^÷×-(%π.45678_')
    expect(screen.getByTitle(t('tools.calc.degreesHint'))).toHaveTextContent('DEG')
  })

  it('reports an invalid formula and does not remember it', async () => {
    renderCalculator()
    await press('5', '×', '=')
    expect(result()).toHaveTextContent(t('tools.calc.error'))
    expect(entries()).toHaveLength(0)
  })

  it('keeps 15 calculations across a remount', async () => {
    const { unmount } = renderCalculator()
    for (let count = 0; count < 16; count++) await press('Clear', ...String(count), '=')
    unmount()
    renderCalculator()
    expect(entries()).toHaveLength(15)
    expect(entries()[0]).toHaveTextContent('15 = 15')
    expect(entries()[14]).toHaveTextContent('1 = 1')
  })

  it('reuses a copy of an entry, so typing leaves it intact', async () => {
    renderCalculator()
    await press('1', '+', '2', '=', 'Clear', 'Reuse calculation')
    expect(display()).toHaveTextContent('1+2_')
    expect(result()).toHaveTextContent('3')
    await press('4')
    expect(display()).toHaveTextContent('1+24_')
    expect(entries()[0]).toHaveTextContent('1+2 = 3')
    expect(stored()[0].tokens).toEqual(['1', '+', '2'])
  })

  it('deletes one calculation', async () => {
    renderCalculator()
    await press('1', '=', 'Clear', '2', '=')
    await fireEvent.click(screen.getAllByRole('button', { name: 'Delete calculation' })[0])
    expect(entries()).toHaveLength(1)
    expect(stored()).toEqual([{ tokens: ['1'], result: '1' }])
  })

  it('shows the display again when a calculation is reused', async () => {
    renderCalculator()
    await press('1', '=', 'Reuse calculation')
    expect(Element.prototype.scrollIntoView).toHaveBeenCalledOnce()
    expect(vi.mocked(Element.prototype.scrollIntoView).mock.contexts[0]).toContainElement(display())
  })

  it('keeps the focus in the history after a deletion', async () => {
    renderCalculator()
    await press('1', '=', 'Clear', '2', '=', 'Clear', '3', '=')
    const deleteButtons = () => screen.queryAllByRole('button', { name: 'Delete calculation' })
    await fireEvent.click(deleteButtons()[1])
    expect(deleteButtons()[1]).toHaveFocus()
    await fireEvent.click(deleteButtons()[1])
    expect(deleteButtons()[0]).toHaveFocus()
    await fireEvent.click(deleteButtons()[0])
    expect(screen.getByRole('heading', { name: t('tools.calc.memory') })).toHaveFocus()
  })

  it('clears all calculations and can restore them', async () => {
    renderCalculator()
    await press('1', '=', 'Clear all')
    expect(entries()).toHaveLength(0)
    expect(stored()).toEqual([])
    await press('Restore')
    expect(entries()).toHaveLength(1)
    expect(stored()).toHaveLength(1)
  })

  it('shows × and ÷ but keeps * and / in the saved history', async () => {
    localStorage.setItem('twwt-calcMemory', JSON.stringify([{ tokens: ['6', '*', '4', '/', '3'], result: '8' }]))
    renderCalculator()
    expect(entries()[0]).toHaveTextContent('6×4÷3 = 8')
    await press('Reuse calculation')
    expect(display()).toHaveTextContent('6×4÷3_')
    await press('×', '2', '=')
    expect(result()).toHaveTextContent('16')
    expect(stored()[0]).toEqual({ tokens: ['6', '*', '4', '/', '3', '*', '2'], result: '16' })
  })

  it('ignores stored entries it cannot read', () => {
    localStorage.setItem('twwt-calcMemory', JSON.stringify([null, {}, { tokens: ['1'], result: '1' }]))
    renderCalculator()
    expect(entries()).toHaveLength(1)
  })
})
