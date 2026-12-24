import { describe, it, expect, beforeEach } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/svelte'
import { createTranslator } from '../../lib/i18n.js'
import BoardFoot from './BoardFoot.svelte'

const t = createTranslator('en')

function renderTool(overrides = {}) {
  const settings = { lang: 'en', unitSystem: 'imperial', currency: 'USD', taxes: { isActivated: true, value: 15 }, ...overrides }
  return render(BoardFoot, { t, settings })
}

const field = (name) => screen.getByLabelText(name)
const type = (name, value) => fireEvent.input(field(name), { target: { value } })
const press = (name) => fireEvent.click(screen.getByRole('button', { name }))
const result = (name) => screen.getByRole('status', { name })
const typePrice = (value) => type('$ / board foot', value)
const stored = (key) => JSON.parse(localStorage.getItem(`twwt-${key}`))

async function typeBoard(length = '8') {
  await type('Width (in)', '6')
  await type('Length', length)
}

beforeEach(() => localStorage.clear())

describe('results', () => {
  it('shows feet, cost and cost with taxes', async () => {
    renderTool()
    await typeBoard()
    await typePrice('5')
    expect(result('Board feet')).toHaveTextContent(/^4$/)
    expect(result('Cost')).toHaveTextContent('$20.00')
    expect(result('With taxes')).toHaveTextContent('$23.00')
  })

  it('takes a length in inches and another thickness', async () => {
    renderTool()
    await typeBoard('96')
    await fireEvent.change(field('Unit (length)'), { target: { selectedIndex: 1 } })
    expect(result('Board feet')).toHaveTextContent(/^4$/)
    await fireEvent.change(field('Thickness (in)'), { target: { selectedIndex: 5 } })
    expect(result('Board feet')).toHaveTextContent(/^8$/)
  })

  it('is 0 with empty fields', () => {
    renderTool()
    expect(result('Board feet')).toHaveTextContent(/^0$/)
    expect(result('Cost')).toHaveTextContent('$0.00')
  })

  it('uses the currency of the settings and hides taxes when off', () => {
    renderTool({ currency: 'EUR', taxes: { isActivated: false, value: 15 } })
    expect(field('€ / board foot')).toBeInTheDocument()
    expect(result('Cost')).toHaveTextContent('€0.00')
    expect(screen.queryByRole('status', { name: 'With taxes' })).not.toBeInTheDocument()
  })
})

describe('species', () => {
  it('cannot be saved without a name', async () => {
    renderTool()
    const save = screen.getByRole('button', { name: "Save/Update species' price" })
    expect(save).toBeDisabled()
    await type('Species', '  ')
    expect(save).toBeDisabled()
  })

  it('keeps one entry per name and fills the price, which stays editable', async () => {
    renderTool()
    await type('Species', 'Oak')
    await typePrice('5')
    await press("Save/Update species' price")
    await type('Species', 'oak')
    await typePrice('6')
    await press("Save/Update species' price")
    await type('Species', '')
    await typePrice('1')
    await type('Species', 'OAK')
    expect(field('$ / board foot')).toHaveValue(6)
    expect(stored('species')).toEqual([{ name: 'oak', price: 6 }])
    await typeBoard()
    expect(result('Cost')).toHaveTextContent('$24.00')
    await typePrice('2')
    expect(result('Cost')).toHaveTextContent('$8.00')
  })

  it('suggests saved names after a remount', () => {
    localStorage.setItem('twwt-species', JSON.stringify([{ name: 'Maple', price: 7 }]))
    const { container } = renderTool()
    expect(container.querySelector('datalist option')).toHaveValue('Maple')
  })
})

describe('tally', () => {
  const rows = () => screen.getAllByRole('row').slice(1)

  async function addTwoEntries() {
    await typeBoard()
    await typePrice('5')
    await type('Species', 'Oak')
    await press('Add to tally')
    await type('Species', '')
    await typePrice('1')
    await press('Add to tally')
  }

  it('adds rows with a total', async () => {
    renderTool()
    await addTwoEntries()
    const [first, second] = rows()
    expect(first).toHaveTextContent('Oak')
    expect(first).toHaveTextContent('$5.00 / b.ft.')
    expect(within(first).getByText('$20.00')).toBeInTheDocument()
    expect(second).toHaveTextContent('Unspecified')
    expect(result('Tally')).toHaveTextContent('$24.00')
    expect(result('Tally With taxes')).toHaveTextContent('$27.60')
    expect(stored('boardFootTally')[1]).toEqual({ bF: 4, price: 1, species: null })
  })

  it('shows the same cost on a row as in the result and the total', async () => {
    renderTool()
    await type('Width (in)', '1')
    await type('Length', '3')
    await typePrice('2.3')
    await press('Add to tally')
    expect(result('Cost')).toHaveTextContent('$0.57')
    expect(result('Tally')).toHaveTextContent('$0.57')
    expect(within(rows()[0]).getByText('$0.57')).toBeInTheDocument()
  })

  it('names the price and cost columns differently and totals the costs shown', async () => {
    renderTool()
    await type('Width (in)', '1')
    await type('Length', '3')
    await typePrice('2.3')
    await press('Add to tally')
    await press('Add to tally')
    expect(screen.getAllByRole('columnheader').map((header) => header.textContent)).toEqual(['Species', 'Unit price', 'Board feet', 'Cost'])
    expect(screen.getAllByRole('cell', { name: '$0.57' })).toHaveLength(2)
    expect(result('Tally')).toHaveTextContent('$1.14')
  })

  it('accepts an empty board and hides the taxed total when off', async () => {
    renderTool({ taxes: { isActivated: false, value: 15 } })
    await press('Add to tally')
    expect(stored('boardFootTally')).toEqual([{ bF: 0, price: 0, species: null }])
    expect(screen.queryByRole('status', { name: 'Tally With taxes' })).not.toBeInTheDocument()
  })

  it('deletes a row, clears and restores', async () => {
    renderTool()
    await addTwoEntries()
    await fireEvent.click(within(rows()[0]).getByRole('button', { name: 'Delete row' }))
    expect(rows()).toHaveLength(1)
    expect(result('Tally')).toHaveTextContent('$4.00')
    await press('Clear tally')
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(stored('boardFootTally')).toEqual([])
    await press('Restore tally')
    expect(rows()).toHaveLength(1)
    expect(stored('boardFootTally')).toHaveLength(1)
  })

  it('survives a remount', async () => {
    const { unmount } = renderTool()
    await addTwoEntries()
    unmount()
    renderTool()
    expect(rows()).toHaveLength(2)
  })
})
