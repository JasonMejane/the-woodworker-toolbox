import { render, screen, fireEvent, within } from '@testing-library/svelte'
import { describe, it, expect } from 'vitest'
import Spacing from './Spacing.svelte'
import { createTranslator } from '../../lib/i18n.js'

const t = createTranslator('en')
const field = (name) => screen.getByRole('spinbutton', { name })
const countField = () => field('Number of elements')
const results = () => screen.getByRole('status')
const type = (name, value) => fireEvent.input(field(name), { target: { value } })
const click = (name) => fireEvent.click(screen.getByRole('button', { name }))
const centers = () => within(results()).queryAllByRole('listitem')

async function renderFilled(unitSystem = 'imperial', unit = 'in') {
  render(Spacing, { props: { t, settings: { unitSystem } } })
  await type(`Length (${unit})`, '96')
  await type(`Elements' width (${unit})`, '1.5')
}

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
    expect(results()).toHaveTextContent("Centers' location (mm)")
  })

  it('keeps the typed count while the max gap decides', async () => {
    await renderFilled()
    await type('Number of elements', '5')
    await type('Max. gap size (in)', '4')
    expect(results()).toHaveTextContent('Number of elements: 17')
    expect(centers()).toHaveLength(17)
    expect(centers()[0]).toHaveTextContent('4.67')
    expect(countField()).toHaveValue(5)
    await type('Max. gap size (in)', '')
    expect(results()).toHaveTextContent('Number of elements: 5')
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
