// Rune compiled by the Svelte plugin; the lint config only knows it in *.svelte.js.
/* global $state */
import { render } from '@testing-library/svelte'
import { afterEach, expect, it } from 'vitest'
import UndoDelete from './UndoDelete.svelte'

const t = (path) => path

// jsdom has no layout: this <main> can scroll by 100px per row, plus the held height.
function renderInMain(initial, scrolledTo) {
  let items = $state.raw(initial)
  let position = scrolledTo
  const main = document.body.appendChild(document.createElement('main'))
  const list = main.appendChild(document.createElement('div'))
  const room = () => items.length * 100 + (parseFloat(list.style.minHeight) || 0)
  Object.defineProperty(main, 'scrollTop', {
    get: () => (position = Math.min(position, room())),
    set(next) {
      position = next
    },
  })
  const props = {
    t,
    onRestored: () => {},
    get items() {
      return items
    },
    set items(next) {
      items = next
    },
  }
  const { component } = render(UndoDelete, { target: list, props })
  return { main, list, component, items: initial }
}

afterEach(() => (document.body.innerHTML = ''))

it('holds the height of a list whose end is on screen, so that a delete does not scroll it', () => {
  const { main, list, component, items } = renderInMain(['a', 'b', 'c'], 300)
  component.remove(items[0])
  expect(main.scrollTop).toBe(300)
  expect(list.style.minHeight).toBe('100px')
  component.remove(items[1])
  expect(main.scrollTop).toBe(300)
  expect(list.style.minHeight).toBe('200px')
  component.forget()
  expect(list.style.minHeight).toBe('')
})

it('leaves the height alone when there is still something to scroll', () => {
  const { main, list, component, items } = renderInMain(['a', 'b', 'c'], 100)
  component.remove(items[0])
  expect(main.scrollTop).toBe(100)
  expect(list.style.minHeight).toBe('')
})
