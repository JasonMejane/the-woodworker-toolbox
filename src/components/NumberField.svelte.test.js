// Rune compiled by the Svelte plugin; the lint config only knows it in *.svelte.js.
/* global $state */
import { render, screen, fireEvent } from '@testing-library/svelte'
import { describe, it, expect } from 'vitest'
import { flushSync } from 'svelte'
import NumberField from './NumberField.svelte'

function renderBound(initial, extra = {}) {
  let value = $state(initial)
  const props = {
    label: 'Width',
    ...extra,
    get value() {
      return value
    },
    set value(next) {
      value = next
    },
  }
  render(NumberField, { props })
  return props
}

describe('NumberField', () => {
  it('updates the bound value when typing and when emptied', async () => {
    const props = renderBound(undefined)
    const input = screen.getByRole('spinbutton', { name: 'Width' })
    await fireEvent.input(input, { target: { value: '12.5' } })
    expect(props.value).toBe(12.5)
    await fireEvent.input(input, { target: { value: '' } })
    expect(props.value).toBeNull()
  })

  it('shows a value set from outside', () => {
    const props = renderBound(3)
    props.value = 7
    flushSync()
    expect(screen.getByRole('spinbutton')).toHaveValue(7)
  })

  it('names the field with its unit and uses a decimal keypad', () => {
    renderBound(1, { unit: 'mm' })
    const input = screen.getByRole('spinbutton', { name: 'Width (mm)' })
    expect(input).toHaveAttribute('step', 'any')
    expect(input).toHaveAttribute('inputmode', 'decimal')
    expect(input).toHaveAttribute('placeholder', '0')
    expect(input).toBeEnabled()
  })

  it('can be disabled and take another placeholder', () => {
    renderBound(1, { disabled: true, placeholder: '8' })
    expect(screen.getByLabelText('Width')).toBeDisabled()
    expect(screen.getByLabelText('Width')).toHaveAttribute('placeholder', '8')
  })
})
