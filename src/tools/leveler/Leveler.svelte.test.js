import { render, screen, fireEvent, act } from '@testing-library/svelte'
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createTranslator } from '../../lib/i18n.js'
import Leveler from './Leveler.svelte'

const t = createTranslator('en')
const renderLeveler = () => render(Leveler, { props: { t, settings: {} } })
const startButton = () => screen.queryByRole('button', { name: t('tools.leveler.start') })
const shows = (key) => screen.queryByText(t(`tools.leveler.${key}`)) !== null

function tilt(beta) {
  const event = new Event('deviceorientation')
  Object.defineProperty(event, 'beta', { value: beta })
  return fireEvent(window, event)
}

const wait = (milliseconds) => act(() => vi.advanceTimersByTime(milliseconds))

function stubPermission(requestPermission) {
  vi.stubGlobal('DeviceOrientationEvent', { requestPermission })
}

async function pressStart() {
  startButton().focus()
  await fireEvent.click(startButton())
  await act()
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('DeviceOrientationEvent', {})
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Leveler', () => {
  it('tells the angle and the level in words', async () => {
    renderLeveler()
    expect(startButton()).toBeNull()
    await tilt(0.5)
    expect(screen.getByText('0.5°')).toBeInTheDocument()
    expect(shows('level')).toBe(true)
    await tilt(12)
    expect(shows('notLevel')).toBe(true)
    await wait(1000)
    expect(shows('notSupported')).toBe(false)
  })

  it('writes the sign apart, so that the digits do not move around zero', async () => {
    renderLeveler()
    await tilt(-0.3)
    expect(screen.getByText('0.3°')).toHaveTextContent('-0.3°')
    await tilt(0.3)
    expect(screen.getByText('0.3°')).toHaveTextContent(/^0\.3°$/)
  })

  it('is not supported without the event type', async () => {
    vi.stubGlobal('DeviceOrientationEvent', undefined)
    renderLeveler()
    await act()
    expect(shows('notSupported')).toBe(true)
  })

  it('is not supported when beta is null, until a reading comes', async () => {
    renderLeveler()
    await tilt(null)
    expect(shows('notSupported')).toBe(true)
    await tilt(90)
    expect(shows('notSupported')).toBe(false)
    expect(shows('level')).toBe(true)
  })

  it('is not supported after 1 second of silence, until a reading comes', async () => {
    renderLeveler()
    await wait(999)
    expect(shows('notSupported')).toBe(false)
    await wait(1)
    expect(shows('notSupported')).toBe(true)
    await tilt(45)
    expect(shows('notSupported')).toBe(false)
    expect(screen.getByText('45.0°')).toBeInTheDocument()
  })

  it('asks permission first on iPhone, then listens', async () => {
    stubPermission(vi.fn().mockResolvedValue('granted'))
    renderLeveler()
    await wait(1000)
    expect(shows('notSupported')).toBe(false)
    await pressStart()
    expect(startButton()).toBeNull()
    expect(document.body).not.toHaveFocus()
    await tilt(3)
    expect(screen.getByText('3.0°')).toBeInTheDocument()
  })

  it.each([
    ['refused', () => Promise.resolve('denied')],
    ['failing', () => Promise.reject(new Error('no gesture'))],
  ])('says access was refused when permission is %s', async (name, requestPermission) => {
    stubPermission(requestPermission)
    renderLeveler()
    await pressStart()
    expect(shows('denied')).toBe(true)
    expect(startButton()).not.toBeNull()
    await tilt(3)
    expect(screen.queryByText('3.0°')).toBeNull()
  })

  it('stops listening and waiting when removed', () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    const { unmount } = renderLeveler()
    unmount()
    expect(remove).toHaveBeenCalledWith('deviceorientation', expect.any(Function))
    expect(vi.getTimerCount()).toBe(0)
  })

  it('does not listen when removed while asking', async () => {
    let answer
    stubPermission(() => new Promise((resolve) => (answer = resolve)))
    const { unmount } = renderLeveler()
    await fireEvent.click(startButton())
    unmount()
    const add = vi.spyOn(window, 'addEventListener')
    answer('granted')
    await act()
    expect(add).not.toHaveBeenCalled()
  })
})
