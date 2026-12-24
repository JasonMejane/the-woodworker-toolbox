import { render, screen, fireEvent } from '@testing-library/svelte'
import { describe, it, expect, beforeEach } from 'vitest'
import { createTranslator } from '../../lib/i18n.js'
import NotePad from './NotePad.svelte'

const t = createTranslator('en')
const note = () => screen.getByRole('textbox', { name: t('toolNames.note-pad') })
const write = (value) => fireEvent.input(note(), { target: { value } })
const press = (action) => fireEvent.click(screen.getByRole('button', { name: t(`tools.common.buttons.${action}`) }))
const stored = () => JSON.parse(localStorage.getItem('twwt-notepad'))
const mount = () => render(NotePad, { props: { t, settings: {} } })

describe('NotePad', () => {
  beforeEach(() => localStorage.clear())

  it('saves what is typed and edited, and keeps it after a remount', async () => {
    const { unmount } = mount()
    expect(note()).toHaveValue('')
    expect(note()).toHaveAttribute('placeholder', t('tools.notePad.placeholder'))
    await write('plane the top')
    await write('plane the top\nsand it')
    expect(stored()).toBe('plane the top\nsand it')
    unmount()
    mount()
    expect(note()).toHaveValue('plane the top\nsand it')
  })

  it('clears and restores, saving both', async () => {
    mount()
    await write('glue up')
    await press('clear')
    expect(note()).toHaveValue('')
    expect(stored()).toBe('')
    await press('restore')
    expect(note()).toHaveValue('glue up')
    expect(stored()).toBe('glue up')
  })
})
