import { act, render, screen, fireEvent } from '@testing-library/svelte'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { createTranslator } from '../../lib/i18n.js'
import Triangle from './Triangle.svelte'

const t = createTranslator('en')

function renderTriangle(unitSystem = 'imperial') {
  render(Triangle, { props: { t, settings: { unitSystem } } })
}

const field = (name) => screen.getByRole('spinbutton', { name })
const type = (name, value) => fireEvent.input(field(name), { target: { value } })
const results = () => screen.queryAllByRole('definition').map((node) => node.textContent)

const announced = () => screen.getByRole('status').textContent
const wait = () => act(() => vi.advanceTimersByTime(1000))

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('Triangle', () => {
  it('shows the picture and no result at first', () => {
    renderTriangle()
    expect(screen.getByRole('img', { name: t('tools.triangle.image') })).toHaveAttribute('src', 'tools/right_triangle.svg')
    expect(results()).toEqual([])
    expect(screen.queryByRole('button', { name: /calculate/i })).toBeNull()
  })

  it('solves as soon as values change, ignoring signs', async () => {
    renderTriangle()
    await type('A (in)', '-3')
    await type('B (in)', '4')
    expect(results()).toEqual(['3 in', '4 in', '5 in', '53.13°', '36.87°'])
    await type('B (in)', '3')
    expect(results()).toEqual(['3 in', '3 in', '4.24 in', '45°', '45°'])
    expect(field('A (in)')).toHaveValue(-3)
    expect(field('C (in)')).toHaveValue(null)
  })

  it('shows the picture, then the results, above the fields', async () => {
    renderTriangle()
    await type('A (in)', '3')
    await type('B (in)', '4')
    const [firstResult] = screen.getAllByRole('definition')
    expect(screen.getByRole('img').compareDocumentPosition(firstResult)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
    expect(firstResult.compareDocumentPosition(field('A (in)'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('uses angles and metric units', async () => {
    renderTriangle('metric')
    await type('C (mm)', '10')
    await type('x (°)', '30')
    expect(results()).toEqual(['8.66 mm', '5 mm', '10 mm', '30°', '60°'])
    await type('y (°)', '30')
    expect(screen.getByText(t('tools.triangle.angles'))).toBeInTheDocument()
    expect(results()).toEqual([])
  })

  it('says when no triangle exists', async () => {
    renderTriangle()
    await type('A (in)', '5')
    await type('C (in)', '3')
    expect(screen.getByText(t('tools.triangle.impossible'))).toBeInTheDocument()
  })

  it('announces after a pause only the values that were not typed', async () => {
    renderTriangle()
    await type('A (in)', '-3')
    await type('B (in)', '4')
    expect(announced()).toBe('')
    await wait()
    expect(announced()).toBe('C 5 in, x 53.13°, y 36.87°')
    await type('C (in)', '3')
    await type('A (in)', '')
    await wait()
    expect(announced()).toBe(t('tools.triangle.impossible'))
  })

  it('clears every field', async () => {
    renderTriangle()
    await type('A (in)', '3')
    await type('B (in)', '4')
    await fireEvent.click(screen.getByRole('button', { name: t('tools.common.buttons.clear') }))
    expect(screen.getAllByRole('spinbutton').map((input) => input.value)).toEqual(['', '', '', '', ''])
    expect(results()).toEqual([])
  })
})
