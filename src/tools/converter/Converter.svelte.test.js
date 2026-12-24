import { act, render, screen, fireEvent } from '@testing-library/svelte'
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import Converter from './Converter.svelte'
import { createTranslator } from '../../lib/i18n.js'

const t = createTranslator('en')
const feetField = () => screen.getByRole('textbox', { name: 'Ft In (decimal or fraction)' })
const millimeterField = () => screen.getByRole('spinbutton', { name: 'Millimeters (mm)' })
const results = () => document.querySelector('.results')
const announced = () => screen.getByRole('status').textContent
const wait = () => act(() => vi.advanceTimersByTime(1000))
const type = (field, value) => fireEvent.input(field, { target: { value } })
const click = (name) => fireEvent.click(screen.getByRole('button', { name }))

function expectResults(inches, feetInches, millimeters) {
  expect(results()).toHaveTextContent(`Inches (decimal): ${inches} in`)
  expect(results()).toHaveTextContent(`Ft In (fraction): ${feetInches}`)
  expect(results()).toHaveTextContent(`Millimeters: ${millimeters} mm`)
}

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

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

  it('shows the results above the fields', () => {
    render(Converter, { props: { t, settings: {} } })
    expect(results().compareDocumentPosition(feetField())).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })

  it('enlarges the result in the unit that was not typed', async () => {
    render(Converter, { props: { t, settings: {} } })
    await type(feetField(), '2')
    expect(screen.getByText('50.8 mm')).toHaveClass('main')
    expect(screen.getByText(`0' 2"`)).not.toHaveClass('main')
    await type(millimeterField(), '254')
    expect(screen.getByText('254 mm')).not.toHaveClass('main')
    expect(screen.getByText(`0' 10"`)).toHaveClass('main')
  })

  it('announces after a pause the unit that was not typed', async () => {
    render(Converter, { props: { t, settings: {} } })
    await wait()
    expect(announced()).toBe('')
    await type(feetField(), '2')
    expect(announced()).toBe('')
    await wait()
    expect(announced()).toBe('Millimeters: 50.8 mm')
    await type(millimeterField(), '254')
    await wait()
    expect(announced()).toBe(`Ft In (fraction): 0' 10"`)
    await click('Clear')
    await wait()
    expect(announced()).toBe('')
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
