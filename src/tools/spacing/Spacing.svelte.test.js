import { act, render, screen, fireEvent } from '@testing-library/svelte'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import Spacing from './Spacing.svelte'
import { createTranslator } from '../../lib/i18n.js'

const t = createTranslator('en')
const field = (name) => screen.getByRole('spinbutton', { name })
const countField = () => field('Number of elements')
const results = () => document.querySelector('.results')
const announced = () => screen.getByRole('status').textContent
const wait = () => act(() => vi.advanceTimersByTime(1000))
const type = (name, value) => fireEvent.input(field(name), { target: { value } })
const click = (name) => fireEvent.click(screen.getByRole('button', { name }))
const centers = () => screen.queryAllByRole('listitem')

async function renderFilled(unitSystem = 'imperial', unit = 'in') {
  render(Spacing, { props: { t, settings: { unitSystem } } })
  await type(`Length (${unit})`, '96')
  await type(`Element width (${unit})`, '1.5')
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('Spacing', () => {
  it('shows zeros and no centres at first', () => {
    render(Spacing, { props: { t, settings: { unitSystem: 'imperial' } } })
    expect(results()).toHaveTextContent('Gap size: 0 in')
    expect(results()).toHaveTextContent('Number of elements: 0')
    expect(centers()).toHaveLength(0)
  })

  it('shows the results above the fields', async () => {
    await renderFilled()
    expect(results().compareDocumentPosition(field('Length (in)'))).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('labels with metric units', async () => {
    await renderFilled('metric', 'mm')
    await type('Number of elements', '17')
    expect(results()).toHaveTextContent('Gap size: 3.92 mm')
    expect(screen.getByRole('heading', { name: 'Center positions (mm)' })).toBeInTheDocument()
  })

  it('lists the centres below the fields, outside the results panel', async () => {
    await renderFilled()
    expect(screen.queryByRole('heading')).toBeNull()
    await type('Number of elements', '17')
    expect(results()).not.toContainElement(centers()[0])
    expect(countField().compareDocumentPosition(centers()[0])).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('follows the last of the two conflicting fields, and empties the other', async () => {
    await renderFilled()
    await type('Number of elements', '5')
    await type('Max. gap size (in)', '4')
    expect(countField()).toHaveValue(null)
    expect(results()).toHaveTextContent('Number of elements: 17')
    expect(centers()).toHaveLength(17)
    expect(centers()[0]).toHaveTextContent('4.67')
    await type('Number of elements', '5')
    expect(field('Max. gap size (in)')).toHaveValue(null)
    expect(results()).toHaveTextContent('Number of elements: 5')
    expect(field('Length (in)')).toHaveValue(96)
  })

  it('announces after a pause the value that was not typed', async () => {
    await renderFilled()
    await wait()
    expect(announced()).toBe('')
    await type('Number of elements', '17')
    expect(announced()).toBe('')
    await wait()
    expect(announced()).toBe('Gap size: 3.92 in')
    await type('Max. gap size (in)', '4')
    await wait()
    expect(announced()).toBe('Number of elements: 17')
    await type('Number of elements', '2.5')
    await wait()
    expect(announced()).toBe('The number of elements must be a whole number.')
  })

  it('writes French with a space before the colon', () => {
    render(Spacing, { props: { t: createTranslator('fr'), settings: { unitSystem: 'metric' } } })
    expect(results().textContent).toContain('Espacement\u00a0: 0 mm')
  })

  it('shows why there is no result', async () => {
    await renderFilled()
    await type('Number of elements', '2.5')
    expect(results()).toHaveTextContent('The number of elements must be a whole number.')
    expect(results()).not.toHaveTextContent('Gap size')
  })

  it('clears every field, again after new input, with nothing to restore', async () => {
    await renderFilled()
    await type('Number of elements', '17')
    await click('Clear')
    expect(field('Length (in)')).toHaveValue(null)
    expect(countField()).toHaveValue(null)
    expect(centers()).toHaveLength(0)
    expect(screen.queryByRole('button', { name: 'Restore' })).not.toBeInTheDocument()
    await type('Number of elements', '3')
    await click('Clear')
    expect(countField()).toHaveValue(null)
  })
})
