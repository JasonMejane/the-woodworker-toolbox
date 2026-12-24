import { afterEach, beforeEach, expect, onTestFinished, test, vi } from 'vitest'
import { loadData, saveData } from './storage.js'

const failWith = (method) =>
  vi.spyOn(Storage.prototype, method).mockImplementation(() => {
    throw new Error('blocked')
  })

function listenForFailure() {
  const listener = vi.fn()
  window.addEventListener('twwt-save-failed', listener)
  onTestFinished(() => window.removeEventListener('twwt-save-failed', listener))
  return listener
}

beforeEach(() => localStorage.clear())
afterEach(() => vi.restoreAllMocks())

test('returns what was saved, under a prefixed key', () => {
  saveData('list', [1, 2])
  expect(localStorage.getItem('twwt-list')).toBe('[1,2]')
  expect(loadData('list', [])).toEqual([1, 2])
})

test('returns the fallback when nothing is stored', () => {
  expect(loadData('note', 'empty')).toBe('empty')
  expect(localStorage.getItem('twwt-note-corrupt')).toBeNull()
})

test('keeps a raw copy of unreadable JSON', () => {
  localStorage.setItem('twwt-list', '[1,')
  expect(loadData('list', [])).toEqual([])
  expect(localStorage.getItem('twwt-list-corrupt')).toBe('[1,')
})

test.each([
  ['{"a":1}', []],
  ['[1]', {}],
  ['null', {}],
  ['5', 'text'],
])('keeps a raw copy of %s when the fallback has another type', (raw, fallback) => {
  localStorage.setItem('twwt-data', raw)
  expect(loadData('data', fallback)).toBe(fallback)
  expect(localStorage.getItem('twwt-data-corrupt')).toBe(raw)
})

test('returns the fallback when reading throws', () => {
  failWith('getItem')
  expect(loadData('list', [])).toEqual([])
})

test('reports a failed write with an event instead of throwing', () => {
  const listener = listenForFailure()
  failWith('setItem')
  expect(() => saveData('list', [1])).not.toThrow()
  expect(listener).toHaveBeenCalledOnce()
})

test('still returns the fallback when the raw copy cannot be written', () => {
  localStorage.setItem('twwt-list', '[1,')
  const listener = listenForFailure()
  failWith('setItem')
  expect(loadData('list', [])).toEqual([])
  expect(listener).toHaveBeenCalledOnce()
})
