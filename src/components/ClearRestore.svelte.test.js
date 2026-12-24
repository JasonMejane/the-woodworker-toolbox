// Rune compiled by the Svelte plugin; the lint config only knows it in *.svelte.js.
/* global $state */
import { render, screen, fireEvent } from '@testing-library/svelte'
import { describe, it, expect } from 'vitest'
import { flushSync } from 'svelte'
import ClearRestore from './ClearRestore.svelte'

const t = (path) => path
const CLEAR = 'tools.common.buttons.clear'
const RESTORE = 'tools.common.buttons.restore'

function renderBound(initial, extra = {}) {
  let value = $state(initial)
  const props = {
    t,
    ...extra,
    get value() {
      return value
    },
    set value(next) {
      value = next
    },
  }
  render(ClearRestore, { props })
  return props
}

const button = (name) => screen.queryByRole('button', { name })

describe('ClearRestore', () => {
  it.each([
    ['array', ['oak', 'ash'], []],
    ['string', 'oak', ''],
  ])('clears and restores a %s', async (_kind, initial, empty) => {
    const props = renderBound(initial)
    await fireEvent.click(button(CLEAR))
    expect(props.value).toEqual(empty)
    expect(button(CLEAR)).not.toBeInTheDocument()
    await fireEvent.click(button(RESTORE))
    expect(props.value).toEqual(initial)
    expect(button(CLEAR)).toBeEnabled()
    expect(button(RESTORE)).not.toBeInTheDocument()
  })

  it('keeps the focus on the button after a clear and a restore', async () => {
    renderBound(['oak'])
    button(CLEAR).focus()
    await fireEvent.click(button(CLEAR))
    expect(button(RESTORE)).toHaveFocus()
    await fireEvent.click(button(RESTORE))
    expect(button(CLEAR)).toHaveFocus()
  })

  it('drops Restore once there are new entries', async () => {
    const props = renderBound(['oak'])
    await fireEvent.click(button(CLEAR))
    props.value = ['ash']
    flushSync()
    expect(button(RESTORE)).not.toBeInTheDocument()
    expect(button(CLEAR)).toBeEnabled()
  })

  it.each([[[]], ['']])('disables Clear when there is nothing to clear (%j)', (initial) => {
    renderBound(initial)
    expect(button(CLEAR)).toBeDisabled()
    expect(button(RESTORE)).not.toBeInTheDocument()
  })

  it('takes its own button labels', async () => {
    renderBound('oak', { clearLabel: 'Wipe', restoreLabel: 'Undo' })
    await fireEvent.click(button('Wipe'))
    expect(button('Undo')).toBeInTheDocument()
  })
})
