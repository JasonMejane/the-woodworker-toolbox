import { render, screen, fireEvent } from '@testing-library/svelte'
import { describe, it, expect, vi } from 'vitest'
import { tick } from 'svelte'
import InstallButton from './InstallButton.svelte'

function fireInstallPrompt() {
  const event = Object.assign(new Event('beforeinstallprompt', { cancelable: true }), { prompt: vi.fn().mockResolvedValue() })
  window.dispatchEvent(event)
  return event
}

const button = () => screen.queryByRole('button', { name: 'Install app' })
const renderButton = () => render(InstallButton, { label: 'Install app' })

describe('InstallButton', () => {
  it('is hidden until the browser offers installation', () => {
    renderButton()
    expect(button()).not.toBeInTheDocument()
  })

  it('appears on beforeinstallprompt and holds back the browser banner', async () => {
    renderButton()
    const event = fireInstallPrompt()
    await tick()
    expect(button()).toBeInTheDocument()
    expect(event.defaultPrevented).toBe(true)
  })

  it('triggers the native prompt once, then hides', async () => {
    renderButton()
    const event = fireInstallPrompt()
    await tick()
    await fireEvent.click(button())
    expect(event.prompt).toHaveBeenCalledOnce()
    expect(button()).not.toBeInTheDocument()
  })

  it('hides after appinstalled', async () => {
    renderButton()
    fireInstallPrompt()
    await tick()
    window.dispatchEvent(new Event('appinstalled'))
    await tick()
    expect(button()).not.toBeInTheDocument()
  })

  it.each([
    ['the prompt', () => fireEvent.click(button())],
    ['appinstalled', () => window.dispatchEvent(new Event('appinstalled'))],
  ])('keeps the focus in place when %s hides the button', async (name, hideButton) => {
    const { container } = renderButton()
    fireInstallPrompt()
    await tick()
    button().focus()

    await hideButton()
    await tick()

    expect(button()).not.toBeInTheDocument()
    expect(container.firstElementChild).toHaveFocus()
  })

  it('leaves the focus alone when it is elsewhere', async () => {
    renderButton()
    fireInstallPrompt()
    await tick()

    window.dispatchEvent(new Event('appinstalled'))
    await tick()

    expect(document.body).toHaveFocus()
  })
})
