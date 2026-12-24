// Rune compiled by the Svelte plugin; the lint config only knows it in *.svelte.js.
/* global $state */
import { fireEvent, render, screen } from '@testing-library/svelte'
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

const { innerWidth, innerHeight } = window

function resizeWindow(width, height) {
  Object.assign(window, { innerWidth: width, innerHeight: height })
  return fireEvent(window, new Event('resize'))
}

afterEach(() => {
  document.body.innerHTML = ''
  Object.assign(window, { innerWidth, innerHeight })
})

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

it('releases the held height when the phone is rotated, not when its keyboard closes', async () => {
  await resizeWindow(360, 400)
  const { list, component, items } = renderInMain(['a', 'b', 'c'], 300)
  component.remove(items[0])
  await resizeWindow(360, 740)
  expect(list.style.minHeight).toBe('100px')
  await resizeWindow(740, 360)
  expect(list.style.minHeight).toBe('')
  component.remove(items[1])
  expect(list.style.minHeight).not.toBe('')
  await resizeWindow(360, 740)
  expect(list.style.minHeight).toBe('')
})

it('releases the held height when the row is restored', async () => {
  const { list, component, items } = renderInMain(['a', 'b', 'c'], 300)
  component.remove(items[0])
  expect(list.style.minHeight).toBe('100px')
  await fireEvent.click(screen.getByRole('button', { name: 'tools.common.list.restore' }))
  expect(list.style.minHeight).toBe('')
})
