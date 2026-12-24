import { render, screen, fireEvent } from '@testing-library/svelte'
import { flushSync } from 'svelte'
import { describe, it, expect, beforeEach } from 'vitest'
import App from './App.svelte'
import CutList from './tools/cut-list/CutList.svelte'
import ShoppingList from './tools/shopping-list/ShoppingList.svelte'
import NotePad from './tools/note-pad/NotePad.svelte'
import BoardFoot from './tools/board-foot/BoardFoot.svelte'
import Calculator from './tools/calc/Calculator.svelte'
import { createTranslator } from './lib/i18n.js'

const t = createTranslator('en')
const settings = { lang: 'en', unitSystem: 'imperial', currency: 'USD', taxes: { isActivated: false, value: 0 } }
const read = (key) => JSON.parse(localStorage.getItem(`twwt-${key}`))

function saveInOtherWindow(key, value) {
  localStorage.setItem(`twwt-${key}`, JSON.stringify(value))
  window.dispatchEvent(new StorageEvent('storage', { key: `twwt-${key}` }))
  flushSync()
}

const click = (name) => fireEvent.click(screen.getByRole('button', { name }))

beforeEach(() => {
  localStorage.clear()
  location.hash = ''
})

describe('a save made in another window', () => {
  it.each([
    ['Cut list', CutList, 'cutlist', { length: '10', width: '2', qty: 1, checked: false }],
    ['Shopping list', ShoppingList, 'shoplist', { name: 'glue', price: 3, qty: 1, checked: false }],
  ])('is kept when the %s saves next', async (_name, Tool, key, row) => {
    render(Tool, { props: { t, settings } })
    saveInOtherWindow(key, [row])
    await click(t('tools.common.list.add'))
    expect(read(key)).toHaveLength(2)
    expect(read(key)[0]).toEqual(row)
  })

  it('shows up in the note pad', () => {
    render(NotePad, { props: { t } })
    saveInOtherWindow('notepad', 'from the other window')
    expect(screen.getByRole('textbox')).toHaveValue('from the other window')
  })

  it('keeps tally rows and species in Board foot', async () => {
    render(BoardFoot, { props: { t, settings } })
    saveInOtherWindow('boardFootTally', [{ bF: 1, price: 2, species: 'Ash' }])
    saveInOtherWindow('species', [{ name: 'Ash', price: 2 }])
    await click('Add to tally')
    await fireEvent.input(screen.getByLabelText('Species'), { target: { value: 'Oak' } })
    await click("Save/Update species' price")
    expect(read('boardFootTally')).toHaveLength(2)
    expect(read('species')).toHaveLength(2)
  })

  it('keeps calculator memory, ignoring unreadable entries', async () => {
    render(Calculator, { props: { t } })
    saveInOtherWindow('calcMemory', [{ tokens: ['2'], result: 2 }, null])
    await click('1')
    await click('=')
    expect(read('calcMemory')).toHaveLength(2)
  })

  it('keeps the settings, also after the storage is cleared', async () => {
    location.hash = '#settings'
    render(App)
    saveInOtherWindow('settings', { ...settings, currency: 'EUR' })
    await fireEvent.change(screen.getByLabelText(t('settings.lang')), { target: { value: 'fr' } })
    expect(read('settings')).toMatchObject({ currency: 'EUR', lang: 'fr' })
    localStorage.clear()
    window.dispatchEvent(new StorageEvent('storage', { key: null }))
    flushSync()
    expect(read('settings').currency).toBe('CAD')
  })
})
