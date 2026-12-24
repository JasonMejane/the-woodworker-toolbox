import { render, screen, fireEvent, within } from '@testing-library/svelte'
import { describe, it, expect, beforeEach } from 'vitest'
import { createTranslator } from '../../lib/i18n.js'
import CutList from './CutList.svelte'

const t = createTranslator('en')
const button = (name, scope = screen) => scope.getByRole('button', { name })
const press = (name, scope) => fireEvent.click(button(name, scope))
const rows = () => screen.queryAllByRole('listitem')
const field = (scope, label) => within(scope).getByLabelText(label)
const type = (scope, label, value) => fireEvent.input(field(scope, label), { target: { value } })
const addForm = () => button(t('tools.common.list.add')).closest('form')
const stored = () => JSON.parse(localStorage.getItem('twwt-cutlist'))
const mount = () => render(CutList, { props: { t, settings: {} } })

async function addCut(length, width, qty) {
  await type(addForm(), 'Length', length)
  await type(addForm(), 'Width', width)
  await type(addForm(), 'Qty', qty)
  await press(t('tools.common.list.add'))
}

describe('CutList', () => {
  beforeEach(() => localStorage.clear())

  it('adds, edits and checks a cut, and keeps it after a remount', async () => {
    const { unmount } = mount()
    await addCut('30 1/2', '4', '2')
    expect(stored()).toEqual([{ length: '30 1/2', width: '4', qty: 2, checked: false }])
    await type(rows()[0], 'Width', '5')
    expect(stored()[0].width).toBe('5')
    await press(/^Check row/)
    expect(stored()[0].checked).toBe(true)
    unmount()
    mount()
    expect(screen.getByRole('heading', { name: t('tools.cutList.done') })).toBeInTheDocument()
    expect(field(rows()[0], 'Length')).toHaveValue('30 1/2')
    expect(field(rows()[0], 'Qty')).toHaveValue(2)
  })

  it('clears and restores, saving both, and restored rows stay editable', async () => {
    mount()
    await addCut('30', '4', '2')
    await press(t('tools.common.buttons.clear'))
    expect(rows()).toHaveLength(0)
    expect(stored()).toEqual([])
    await press(t('tools.common.list.restoreAll'))
    expect(stored()).toHaveLength(1)
    await type(rows()[0], 'Length', '31')
    expect(stored()[0].length).toBe('31')
  })

  it('names the buttons of a row after its length and width', async () => {
    mount()
    await addCut('30', '4', '2')
    await addCut('20', '', '1')
    expect(button('Delete row 1: 30 × 4')).toBeInTheDocument()
    expect(button('Delete row 2: 20')).toBeInTheDocument()
  })

  it('saves a delete and its undo', async () => {
    mount()
    await addCut('30', '4', '2')
    await addCut('20', '3', '1')
    const before = stored()
    await press(/^Delete row/, within(rows()[0]))
    expect(stored()).toEqual([before[1]])
    await press(t('tools.common.list.restore'))
    expect(stored()).toEqual(before)
  })
})
