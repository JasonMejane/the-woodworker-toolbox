import { afterAll, beforeAll, beforeEach, expect, test, vi } from 'vitest'
import { leaveTool, openTool, parseView, showTab } from './navigation.js'

const toolKeys = ['calc', 'leveler']
const hashChanges = vi.fn()

beforeAll(() => window.addEventListener('hashchange', hashChanges))
afterAll(() => window.removeEventListener('hashchange', hashChanges))
beforeEach(() => {
  history.replaceState(null, '', '/app/?source=pwa')
  hashChanges.mockClear()
})

test.each([
  ['', { name: 'tools' }],
  ['#', { name: 'tools' }],
  ['#tools', { name: 'tools' }],
  ['#nothing', { name: 'tools' }],
  ['#settings', { name: 'settings' }],
  ['#about', { name: 'about' }],
  ['#calc', { name: 'tool', toolKey: 'calc' }],
])('parses %s', (hash, view) => {
  expect(parseView(hash, toolKeys)).toEqual(view)
})

test('opens a tool as a new history entry and announces it', () => {
  const { length } = history
  openTool('calc')
  expect(location.hash).toBe('#calc')
  expect(history.state).toEqual({ fromList: true })
  expect(history.length).toBe(length + 1)
  expect(hashChanges).toHaveBeenCalledOnce()
})

test.each([
  ['settings', '#settings'],
  ['about', '#about'],
  ['tools', ''],
])('shows the %s tab in place', (name, hash) => {
  history.replaceState(null, '', '#calc')
  const { length } = history
  showTab(name)
  expect(location.hash).toBe(hash)
  expect(location.pathname + location.search).toBe('/app/?source=pwa')
  expect(history.length).toBe(length)
  expect(hashChanges).toHaveBeenCalledOnce()
})

test('goes back when the tool was opened from the list', async () => {
  openTool('calc')
  hashChanges.mockClear()
  leaveTool()
  await vi.waitFor(() => expect(hashChanges).toHaveBeenCalled())
  expect(location.hash).toBe('')
})

test('replaces a directly linked tool with the list', () => {
  history.replaceState(null, '', '#calc')
  const back = vi.spyOn(history, 'back')
  leaveTool()
  expect(back).not.toHaveBeenCalled()
  expect(location.hash).toBe('')
  expect(hashChanges).toHaveBeenCalledOnce()
})
