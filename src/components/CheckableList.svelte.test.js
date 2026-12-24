// Rune compiled by the Svelte plugin; the lint config only knows it in *.svelte.js.
/* global $state */
import { render, screen, fireEvent, within } from '@testing-library/svelte'
import { describe, it, expect } from 'vitest'
import CheckableList from './CheckableList.svelte'

const columns = [
  { key: 'count', label: 'Count', type: 'number' },
  { key: 'name', label: 'Name', type: 'text' },
]

function renderList(initial = []) {
  let items = $state(initial)
  const props = {
    columns,
    doneLabel: 'Done',
    t: (path) => path,
    get items() {
      return items
    },
    set items(next) {
      items = next
    },
  }
  const { container } = render(CheckableList, { props })
  return { props, form: container.querySelector('form') }
}

const row = (name, checked = false) => ({ count: 1, name, checked })
const names = (items) => items.map((item) => item.name)
const rows = () => screen.queryAllByRole('listitem')
const press = (scope, action) => fireEvent.click(within(scope).getByRole('button', { name: `tools.common.list.${action}` }))
const type = (scope, label, value) => fireEvent.input(within(scope).getByLabelText(label), { target: { value } })

describe('CheckableList', () => {
  it('adds the typed row last and empties the fields', async () => {
    const { props, form } = renderList([row('glue')])
    await type(form, 'Count', '4')
    await type(form, 'Name', 'screws')
    await press(form, 'add')
    expect(props.items[1]).toEqual({ count: 4, name: 'screws', checked: false })
    expect(within(form).getByLabelText('Count')).toHaveValue(null)
    expect(within(form).getByLabelText('Name')).toHaveValue('')
  })

  // jsdom has no implicit submission: Enter in a browser submits a form that has a submit button.
  it('adds on form submit, which is what Enter does', async () => {
    const { props, form } = renderList()
    expect(within(form).getByRole('button', { name: 'tools.common.list.add' })).toHaveAttribute('type', 'submit')
    await type(form, 'Name', 'nails')
    expect(await fireEvent.submit(form)).toBe(false)
    expect(names(props.items)).toEqual(['nails'])
  })

  it('allows an empty row', async () => {
    const { props, form } = renderList()
    await press(form, 'add')
    expect(props.items).toEqual([{ count: null, name: '', checked: false }])
  })

  it('edits an unchecked row in place', async () => {
    const { props } = renderList([row('glue'), row('wax')])
    await type(rows()[1], 'Name', 'oil')
    await type(rows()[1], 'Count', '3')
    expect(props.items[1]).toEqual({ count: 3, name: 'oil', checked: false })
  })

  it('checks a row into a read-only done section and back', async () => {
    const { props } = renderList([row('glue'), row('wax')])
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
    await press(rows()[0], 'check')
    expect(screen.getByRole('heading', { name: 'Done' })).toBeInTheDocument()
    expect(props.items[0].checked).toBe(true)
    expect(within(rows()[1]).getByLabelText('Name')).toHaveValue('glue')
    expect(within(rows()[1]).getByLabelText('Name')).toHaveAttribute('readonly')
    expect(within(rows()[0]).getByLabelText('Name')).not.toHaveAttribute('readonly')
    await press(rows()[1], 'uncheck')
    expect(props.items[0].checked).toBe(false)
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
  })

  it('deletes the right row among several, checked or not', async () => {
    const { props } = renderList([row('a'), row('b'), row('c'), row('d', true)])
    await press(rows()[1], 'remove')
    expect(names(props.items)).toEqual(['a', 'c', 'd'])
    await press(rows()[2], 'remove')
    expect(names(props.items)).toEqual(['a', 'c'])
  })
})
