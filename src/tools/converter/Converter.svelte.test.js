import { render, screen, fireEvent } from '@testing-library/svelte'
import { describe, it, expect } from 'vitest'
import Converter from './Converter.svelte'
import { createTranslator } from '../../lib/i18n.js'

const t = createTranslator('en')
const feetField = () => screen.getByRole('textbox', { name: 'Ft In (decimal or fraction)' })
const millimeterField = () => screen.getByRole('spinbutton', { name: 'Millimeters (mm)' })
const results = () => screen.getByRole('status')
const type = (field, value) => fireEvent.input(field, { target: { value } })
const click = (name) => fireEvent.click(screen.getByRole('button', { name }))

function expectResults(inches, feetInches, millimeters) {
  expect(results()).toHaveTextContent(`Inches (decimal): ${inches} in`)
  expect(results()).toHaveTextContent(`Ft In (fraction): ${feetInches}`)
  expect(results()).toHaveTextContent(`Millimeters: ${millimeters} mm`)
}

describe('Converter', () => {
  it('shows zeros at first', () => {
    render(Converter, { props: { t, settings: {} } })
    expectResults(0, `0' 0"`, 0)
  })

  it('follows the last field typed in without filling the other', async () => {
    render(Converter, { props: { t, settings: {} } })
    await type(feetField(), `5' 7" 1/8`)
    expectResults(67.125, `5' 7 1/8"`, 1704.98)
    expect(millimeterField()).toHaveValue(null)
    await type(millimeterField(), '304.78')
    expectResults(11.999, `1' 0"`, 304.78)
    expect(feetField()).toHaveValue(`5' 7" 1/8`)
    await type(feetField(), '2')
    expectResults(2, `0' 2"`, 50.8)
  })

  it('clears both fields, with nothing to restore', async () => {
    render(Converter, { props: { t, settings: {} } })
    await type(feetField(), '2')
    await type(millimeterField(), '254')
    await click('Clear')
    expect(feetField()).toHaveValue('')
    expect(millimeterField()).toHaveValue(null)
    expectResults(0, `0' 0"`, 0)
    expect(screen.queryByRole('button', { name: 'Restore' })).not.toBeInTheDocument()
  })
})
