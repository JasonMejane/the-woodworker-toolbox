import { act, render, screen } from '@testing-library/svelte'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Announcer from './Announcer.svelte'

const wait = (milliseconds) => act(() => vi.advanceTimersByTime(milliseconds))
const announced = () => screen.getByRole('status').textContent

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('Announcer', () => {
  it('speaks only the last text, one second after the last change', async () => {
    const { rerender } = render(Announcer, { text: 'Gap: 1' })
    await wait(999)
    await rerender({ text: 'Gap: 2' })
    await wait(999)
    expect(announced()).toBe('')
    await wait(1)
    expect(announced()).toBe('Gap: 2')
  })

  it('leaves the page alone when the text comes back to what was said', async () => {
    const { rerender } = render(Announcer, { text: 'Gap: 1' })
    await wait(1000)
    const observer = new MutationObserver(() => {})
    observer.observe(screen.getByRole('status'), { childList: true, characterData: true, subtree: true })
    await rerender({ text: 'Gap: 12' })
    await wait(500)
    await rerender({ text: 'Gap: 1' })
    await wait(1000)
    expect(observer.takeRecords()).toEqual([])
  })

  it('leaves no timer behind', () => {
    const { unmount } = render(Announcer, { text: 'Gap: 1' })
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
