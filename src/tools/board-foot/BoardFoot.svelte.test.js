import { afterEach, describe, it, expect, beforeEach, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/svelte'
import { flushSync } from 'svelte'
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
afterEach(() => vi.restoreAllMocks())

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

describe('announcing the result', () => {
  const wait = () => act(() => vi.advanceTimersByTime(1000))
  const announcement = (text) => screen.queryByText(text, { selector: '[role="status"]' })

  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('names the board feet, then the cost once there is a price, after a pause', async () => {
    renderTool()
    await typeBoard()
    expect(announcement('Board feet: 4')).toBeNull()
    await wait()
    expect(announcement('Board feet: 4')).toBeInTheDocument()
    await typePrice('5')
    await wait()
    expect(announcement('Cost: $20.00')).toBeInTheDocument()
  })

  it('is silent while there is no board', async () => {
    renderTool()
    await typePrice('5')
    await wait()
    expect(announcement(/:/)).toBeNull()
  })

  it('leaves the results that change at each key press out of the live messages', () => {
    renderTool()
    for (const name of ['Board feet', 'Cost', 'With taxes']) expect(result(name)).toHaveAttribute('aria-live', 'off')
  })
})

describe('adding and saving', () => {
  it('has one primary button, which announces each addition', async () => {
    const { container } = renderTool()
    await typeBoard()
    expect(container.querySelectorAll('.primary')).toHaveLength(1)
    const add = screen.getByRole('button', { name: 'Add to tally' })
    expect(add).toHaveClass('primary')
    await fireEvent.click(add)
    const announced = screen.getByText('Added')
    expect(announced.closest('[role="status"]')).toBeInTheDocument()
    await fireEvent.click(add)
    expect(screen.getByText('Added')).not.toBe(announced)
  })

  it('refuses an empty board, until something is typed', async () => {
    renderTool()
    await fireEvent.change(field('Thickness (in)'), { target: { selectedIndex: 5 } })
    await type('Species', ' ')
    await press('Add to tally')
    expect(stored('boardFootTally')).toEqual([])
    expect(screen.getByText('Fill in at least one field.')).toHaveClass('message')
    expect(field('Species')).toHaveFocus()
    await type('Length', '8')
    expect(screen.queryByText('Fill in at least one field.')).not.toBeInTheDocument()
  })

  it.each([
    ['Species', 'Oak'],
    ['$ / board foot', '5'],
    ['Length', '8'],
    ['Width (in)', '0'],
  ])('accepts a board with only its %s', async (name, value) => {
    renderTool()
    await type(name, value)
    await press('Add to tally')
    expect(stored('boardFootTally')).toHaveLength(1)
  })

  it('announces a saved species until the next input', async () => {
    renderTool()
    await type('Species', 'Oak')
    await press("Save/Update species' price")
    expect(screen.getByText('Saved')).toBeInTheDocument()
    await typePrice('5')
    expect(screen.queryByText('Saved')).not.toBeInTheDocument()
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

  it('hides the taxed total when off', async () => {
    renderTool({ taxes: { isActivated: false, value: 15 } })
    await typeBoard()
    await press('Add to tally')
    expect(screen.queryByRole('status', { name: 'Tally With taxes' })).not.toBeInTheDocument()
  })

  it('deletes a row, clears and restores', async () => {
    renderTool()
    await addTwoEntries()
    await fireEvent.click(within(rows()[0]).getByRole('button', { name: /^Delete row/ }))
    expect(rows()).toHaveLength(1)
    expect(result('Tally')).toHaveTextContent('$4.00')
    await press('Clear tally')
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    expect(stored('boardFootTally')).toEqual([])
    await press('Restore tally')
    expect(rows()).toHaveLength(1)
    expect(stored('boardFootTally')).toHaveLength(1)
  })

  describe('deleting a row', () => {
    const entries = ['Oak', 'Ash', 'Elm'].map((species) => ({ bF: 1, price: 2, species }))
    const speciesSaved = () => stored('boardFootTally').map((entry) => entry.species)
    const deleteRow = (index) => fireEvent.click(within(rows()[index]).getByRole('button', { name: /^Delete row/ }))

    function saveInOtherWindow(tally) {
      localStorage.setItem('twwt-boardFootTally', JSON.stringify(tally))
      window.dispatchEvent(new StorageEvent('storage', { key: 'twwt-boardFootTally' }))
      flushSync()
    }

    beforeEach(() => localStorage.setItem('twwt-boardFootTally', JSON.stringify(entries)))

    it('can be undone, at the original position', async () => {
      renderTool()
      await deleteRow(1)
      expect(speciesSaved()).toEqual(['Oak', 'Elm'])
      expect(screen.getByText('Row deleted')).toBeInTheDocument()
      await press('Restore row')
      expect(rows()[1]).toHaveTextContent('Ash')
      expect(speciesSaved()).toEqual(['Oak', 'Ash', 'Elm'])
      expect(screen.getByText('Row restored')).toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Restore row' })).not.toBeInTheDocument()
    })

    it('does not scroll', async () => {
      renderTool()
      const focus = vi.spyOn(HTMLElement.prototype, 'focus')
      await deleteRow(1)
      expect(focus).toHaveBeenLastCalledWith({ preventScroll: true })
    })

    it('names each delete button after its row', () => {
      localStorage.setItem('twwt-boardFootTally', JSON.stringify([entries[0], { bF: 1, price: 2, species: null }]))
      renderTool()
      const names = screen.getAllByRole('button', { name: /^Delete row/ }).map((element) => element.getAttribute('aria-label'))
      expect(names).toEqual(['Delete row 1: Oak', 'Delete row 2'])
    })

    it('keeps the focus on Restore, then on the restored row', async () => {
      renderTool()
      await deleteRow(1)
      expect(screen.getByRole('button', { name: 'Restore row' })).toHaveFocus()
      await press('Restore row')
      expect(within(rows()[1]).getByRole('button', { name: /^Delete row/ })).toHaveFocus()
    })

    it('can be undone for the only row', async () => {
      localStorage.setItem('twwt-boardFootTally', JSON.stringify([entries[0]]))
      renderTool()
      await deleteRow(0)
      expect(screen.queryByRole('table')).not.toBeInTheDocument()
      await press('Restore row')
      expect(speciesSaved()).toEqual(['Oak'])
    })

    it('keeps what another window saved before the undo', async () => {
      renderTool()
      await deleteRow(1)
      saveInOtherWindow([entries[0], entries[2], { bF: 3, price: 4, species: 'Fir' }])
      await press('Restore row')
      expect(speciesSaved()).toEqual(['Oak', 'Ash', 'Elm', 'Fir'])
    })

    it('cannot be undone any more once the tally is cleared', async () => {
      renderTool()
      await deleteRow(1)
      await press('Clear tally')
      expect(screen.queryByRole('button', { name: 'Restore row' })).not.toBeInTheDocument()
      await press('Restore tally')
      expect(speciesSaved()).toEqual(['Oak', 'Elm'])
    })

    it('does not announce a restored row again after a clear and a restore', async () => {
      renderTool()
      await deleteRow(1)
      await press('Restore row')
      await press('Clear tally')
      await press('Restore tally')
      expect(screen.queryByText('Row restored')).not.toBeInTheDocument()
    })
  })

  it('survives a remount', async () => {
    const { unmount } = renderTool()
    await addTwoEntries()
    unmount()
    renderTool()
    expect(rows()).toHaveLength(2)
  })
})
