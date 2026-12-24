// Rune compiled by the Svelte plugin; the lint config only knows it in *.svelte.js.
/* global $state */
import { render, screen, fireEvent, within } from '@testing-library/svelte'
import { afterEach, describe, it, expect, vi } from 'vitest'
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
const button = (scope, action) => within(scope).getByRole('button', { name: new RegExp(`^tools\\.common\\.list\\.${action}( |$)`) })
const press = (scope, action) => fireEvent.click(button(scope, action))
const restoreRow = () => screen.queryByRole('button', { name: 'tools.common.list.restore' })
const restoreList = () => screen.queryByRole('button', { name: 'tools.common.list.restoreAll' })
const message = (key) => screen.queryByText(`tools.common.status.${key}`)
const type = (scope, label, value) => fireEvent.input(within(scope).getByLabelText(label), { target: { value } })

describe('CheckableList', () => {
  afterEach(() => vi.restoreAllMocks())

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

  it.each([
    ['nothing typed', ''],
    ['only spaces', '  '],
  ])('refuses a blank row: %s', async (_case, name) => {
    const { props, form } = renderList([{ count: null, name: '', checked: false }])
    await type(form, 'Name', name)
    await press(form, 'add')
    expect(props.items).toHaveLength(1)
    expect(message('blankRow')).toHaveClass('message')
    expect(form.querySelector('input')).toHaveFocus()
  })

  it('drops the blank row message as soon as something is typed', async () => {
    const { form } = renderList()
    await press(form, 'add')
    await type(form, 'Name', 'g')
    expect(message('blankRow')).not.toBeInTheDocument()
  })

  it('accepts a row with a single field filled, even with 0', async () => {
    const { props, form } = renderList()
    await type(form, 'Count', '0')
    await press(form, 'add')
    expect(props.items).toEqual([{ count: 0, name: '', checked: false }])
  })

  it('reports each added row and returns to the first field', async () => {
    const { form } = renderList()
    await type(form, 'Name', 'glue')
    await press(form, 'add')
    const first = message('added')
    expect(form.querySelector('input')).toHaveFocus()
    await type(form, 'Name', 'wax')
    await press(form, 'add')
    // A new element, or a screen reader would not repeat the same words.
    expect(message('added')).not.toBe(first)
  })

  it('keeps a row name on one line of text', async () => {
    const { props } = renderList([row('glue')])
    const name = within(rows()[0]).getByLabelText('Name')
    expect(await fireEvent.keyDown(name, { key: 'Enter' })).toBe(false)
    await type(rows()[0], 'Name', 'wood\nglue')
    expect(props.items[0].name).toBe('wood glue')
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

  it('restores a deleted row to its place, once', async () => {
    const { props } = renderList([row('a'), row('b'), row('c', true)])
    await press(rows()[0], 'remove')
    expect(message('rowDeleted')).toBeInTheDocument()
    await fireEvent.click(restoreRow())
    expect(names(props.items)).toEqual(['a', 'b', 'c'])
    expect(message('rowRestored')).toBeInTheDocument()
    expect(restoreRow()).not.toBeInTheDocument()
    expect(button(rows()[0], 'check')).toHaveFocus()
    await type(rows()[0], 'Name', 'edited')
    expect(props.items[0].name).toBe('edited')
  })

  it('still restores a deleted row after another one is added', async () => {
    const { props, form } = renderList([row('a'), row('b')])
    await press(rows()[0], 'remove')
    await type(form, 'Name', 'new')
    await press(form, 'add')
    await fireEvent.click(restoreRow())
    expect(names(props.items)).toEqual(['a', 'b', 'new'])
  })

  it('offers only one Restore after a delete and a clear, for the cleared rows', async () => {
    const { props } = renderList([row('a'), row('b')])
    await press(rows()[0], 'remove')
    const clear = screen.getByRole('button', { name: 'tools.common.buttons.clear' })
    clear.focus()
    await fireEvent.click(clear)
    expect(props.items).toEqual([])
    expect(restoreRow()).not.toBeInTheDocument()
    expect(restoreList()).toHaveFocus()
    await fireEvent.click(restoreList())
    expect(names(props.items)).toEqual(['b'])
    expect(message('rowRestored')).not.toBeInTheDocument()
  })

  it('names the two undos differently when both are offered', async () => {
    const { props, form } = renderList([row('a')])
    await fireEvent.click(screen.getByRole('button', { name: 'tools.common.buttons.clear' }))
    await type(form, 'Name', 'new')
    await press(form, 'add')
    await press(rows()[0], 'remove')
    expect(restoreRow()).toBeInTheDocument()
    await fireEvent.click(restoreList())
    expect(names(props.items)).toEqual(['a'])
    expect(restoreRow()).not.toBeInTheDocument()
  })

  it('says that the list is empty until it has a row', async () => {
    const { form } = renderList()
    expect(screen.getByText('tools.common.list.empty')).toBeInTheDocument()
    await type(form, 'Name', 'glue')
    await press(form, 'add')
    expect(screen.queryByText('tools.common.list.empty')).not.toBeInTheDocument()
    await press(rows()[0], 'check')
    expect(screen.queryByText('tools.common.list.empty')).not.toBeInTheDocument()
  })

  it('moves the focus to a neighbour after a delete, and to Restore after the last one', async () => {
    renderList([row('a'), row('b'), row('c')])
    await press(rows()[1], 'remove')
    expect(button(rows()[1], 'remove')).toHaveFocus()
    await press(rows()[1], 'remove')
    expect(button(rows()[0], 'remove')).toHaveFocus()
    await press(rows()[0], 'remove')
    expect(restoreRow()).toHaveFocus()
  })

  it('moves the focus to a neighbour after a check, and to the moved row after the last one', async () => {
    renderList([row('a'), row('b')])
    await press(rows()[0], 'check')
    expect(button(rows()[0], 'check')).toHaveFocus()
    await press(rows()[0], 'check')
    expect(button(rows()[0], 'uncheck')).toHaveFocus()
  })

  it.each([
    ['remove', 1, true],
    ['remove', 0, false],
    ['check', 1, true],
  ])('scrolls after %s only for the keyboard (click count %i)', async (action, detail, preventScroll) => {
    renderList([row('a'), row('b')])
    const focus = vi.spyOn(HTMLElement.prototype, 'focus')
    await fireEvent.click(button(rows()[0], action), { detail })
    expect(focus).toHaveBeenLastCalledWith({ preventScroll })
  })

  it('names the buttons of a row after its number and its text', async () => {
    renderList([row('glue'), row(' '), row('wax', true)])
    const labels = screen.getAllByRole('button').map((element) => element.getAttribute('aria-label'))
    expect(labels.filter(Boolean)).toEqual([
      'tools.common.list.check 1tools.common.colon glue',
      'tools.common.list.remove 1tools.common.colon glue',
      'tools.common.list.check 2',
      'tools.common.list.remove 2',
      'tools.common.list.uncheck 3tools.common.colon wax',
      'tools.common.list.remove 3tools.common.colon wax',
    ])
  })

  it('numbers the buttons in the order on screen when checked and unchecked rows are mixed', () => {
    renderList([row('a', true), row('b'), row('c', true), row('d')])
    const labels = rows().map((item) => button(item, 'remove').getAttribute('aria-label'))
    expect(labels).toEqual(
      ['1 b', '2 d', '3 a', '4 c'].map((text) => `tools.common.list.remove ${text.replace(' ', 'tools.common.colon ')}`),
    )
  })

  it('announces a checked and an unchecked row', async () => {
    renderList([row('glue')])
    await press(rows()[0], 'check')
    expect(message('rowChecked').closest('[role="status"]')).toBeInTheDocument()
    await press(rows()[0], 'uncheck')
    expect(message('rowUnchecked')).toBeInTheDocument()
  })
})
