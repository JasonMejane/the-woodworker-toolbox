import { fireEvent, render, screen, waitFor } from '@testing-library/svelte'
import { tick } from 'svelte'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import App from './App.svelte'
import { createTranslator } from './lib/i18n.js'
import { tools } from './tools/index.js'

const t = createTranslator('en')
const french = createTranslator('fr')

const button = (name) => screen.getByRole('button', { name })
const heading = () => screen.getByRole('heading', { level: 1 }).textContent
const choose = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })
const type = (label, value) => fireEvent.input(screen.getByLabelText(label, { selector: 'form input' }), { target: { value } })
const openTab = (name) => fireEvent.click(button(t(`tabs.${name}.button`)))

async function goTo(address) {
  history.replaceState(null, '', address)
  window.dispatchEvent(new Event('hashchange'))
  await tick()
}

beforeEach(() => {
  localStorage.clear()
  history.replaceState(null, '', '/')
})

afterEach(() => {
  vi.restoreAllMocks()
  delete (/** @type {any} */ (navigator).storage)
})

test('shows the app name as heading and page title', () => {
  render(App)

  expect(heading()).toBe('The WoodWorker Toolbox')
  expect(document.title).toBe('The WoodWorker Toolbox')
  expect(document.documentElement.lang).toBe('en')
})

test.each(tools.map(({ key }) => key))('opens %s from the list and by its address', async (key) => {
  const { unmount } = render(App)
  await fireEvent.click(button(t(`toolNames.${key}`)))

  expect(heading()).toBe(t(`toolNames.${key}`))
  expect(document.title).toBe(t(`toolNames.${key}`))
  expect(location.hash).toBe(`#${key}`)
  expect(screen.queryByRole('button', { name: t(`toolNames.${key}`) })).not.toBeInTheDocument()

  unmount()
  render(App)
  expect(heading()).toBe(t(`toolNames.${key}`))
})

test('the back button closes the tool, which forgets its inputs', async () => {
  render(App)
  await fireEvent.click(button(t('toolNames.converter')))
  await fireEvent.input(screen.getByLabelText(t('tools.converter.ftInInput')), { target: { value: '5' } })

  await fireEvent.click(button(t('app.back')))
  await waitFor(() => expect(heading()).toBe(t('app.title')))

  await fireEvent.click(button(t('toolNames.converter')))
  expect(screen.getByLabelText(t('tools.converter.ftInInput'))).toHaveValue('')
})

test('the tabs change the screen and mark the current one', async () => {
  render(App)
  expect(button(t('tabs.tools.button'))).toHaveAttribute('aria-current', 'page')

  await openTab('settings')
  expect(button(t('tabs.settings.button'))).toHaveAttribute('aria-current', 'page')
  expect(button(t('tabs.tools.button'))).not.toHaveAttribute('aria-current')
  expect(screen.getByLabelText(t('settings.lang'))).toBeInTheDocument()

  await openTab('about')
  expect(screen.getByRole('link', { name: t('about.contact') })).toBeInTheDocument()

  await openTab('tools')
  expect(button(t('toolNames.calc'))).toBeInTheDocument()
})

test.each(['settings', 'about'])('%s shows its own name as heading and page title', async (name) => {
  render(App)

  await openTab(name)

  expect(heading()).toBe(t(`tabs.${name}.button`))
  expect(document.title).toBe(t(`tabs.${name}.button`))
})

test('a view change moves the focus to the heading, the first load does not', async () => {
  render(App)
  expect(document.body).toHaveFocus()

  await fireEvent.click(button(t('toolNames.calc')))
  expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()

  button(t('tabs.settings.button')).focus()
  await openTab('settings')
  expect(screen.getByRole('heading', { level: 1 })).toHaveFocus()
})

test('a tool opens at its top and going back finds the list where it was left', async () => {
  render(App)
  const main = screen.getByRole('main')
  main.scrollTop = 120

  await fireEvent.click(button(t('toolNames.triangle')))
  expect(main.scrollTop).toBe(0)
  main.scrollTop = 40

  await fireEvent.click(button(t('app.back')))
  await waitFor(() => expect(heading()).toBe(t('app.title')))
  expect(main.scrollTop).toBe(120)
})

test('the Tools tab scrolls the list back to its top when it is already open', async () => {
  render(App)
  const main = screen.getByRole('main')
  main.scrollTop = 120

  await openTab('tools')

  expect(main.scrollTop).toBe(0)
})

test('the Tools tab inside a tool returns to the list', async () => {
  render(App)
  await fireEvent.click(button(t('toolNames.calc')))

  await openTab('tools')

  await waitFor(() => expect(heading()).toBe(t('app.title')))
})

test('the Tools tab removes an unknown address', async () => {
  render(App)
  await goTo('#nothing-here')

  await openTab('tools')

  expect(location.hash).toBe('')
})

test('an unknown address shows the list', async () => {
  render(App)

  await goTo('#nothing-here')

  expect(button(t('toolNames.calc'))).toBeInTheDocument()
})

test('French applies at once and survives a remount', async () => {
  const { unmount } = render(App)
  await openTab('settings')

  await choose(t('settings.lang'), 'fr')

  expect(button(french('tabs.tools.button'))).toBeInTheDocument()
  expect(document.documentElement.lang).toBe('fr')
  unmount()
  render(App)
  expect(screen.getByLabelText(french('settings.lang'))).toHaveValue('fr')
})

test('a tool name can wrap after its slash and keeps its accessible name', async () => {
  localStorage.setItem('twwt-settings', JSON.stringify({ lang: 'fr' }))
  render(App)

  const tile = button('Tableau perçage/taraudage')
  expect(tile.querySelector('wbr')).toBeInTheDocument()

  await fireEvent.click(tile)
  expect(screen.getByRole('heading', { level: 1, name: 'Tableau perçage/taraudage' }).querySelector('wbr')).toBeInTheDocument()
})

test.each(['en', 'fr'])('the unit note shows and describes the unit field (%s)', async (lang) => {
  localStorage.setItem('twwt-settings', JSON.stringify({ lang }))
  const translate = createTranslator(lang)
  render(App)

  await goTo('#settings')

  expect(screen.getByText(translate('settings.unitNote'))).toBeVisible()
  expect(screen.getByLabelText(translate('settings.unit.title'))).toHaveAccessibleDescription(translate('settings.unitNote'))
})

test.each([
  ['en', ['General', 'Prices']],
  ['fr', ['Général', 'Prix']],
])('the settings are in two named groups (%s)', async (lang, names) => {
  localStorage.setItem('twwt-settings', JSON.stringify({ lang }))
  render(App)

  await goTo('#settings')

  expect(screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent)).toEqual(names)
})

test('the tax field is disabled while taxes are off', async () => {
  render(App)
  await openTab('settings')
  const taxField = screen.getByLabelText(t('settings.taxes.value'))

  expect(taxField).toBeDisabled()
  expect(taxField).toHaveAttribute('placeholder', '0')

  await fireEvent.click(screen.getByLabelText(t('settings.taxes.apply')))
  expect(taxField).toBeEnabled()
})

test('currency and taxes reach the shopping list', async () => {
  render(App)
  await openTab('settings')
  await choose(t('settings.currency'), 'EUR')
  await fireEvent.click(screen.getByLabelText(t('settings.taxes.apply')))
  await fireEvent.input(screen.getByLabelText(t('settings.taxes.value')), { target: { value: '10' } })

  await openTab('tools')
  await fireEvent.click(button(t('toolNames.shopping-list')))
  await type(t('tools.shopList.price'), '100')
  await fireEvent.click(button(t('tools.common.list.add')))

  expect(screen.getByText('€100.00')).toBeInTheDocument()
  expect(screen.getByText('€110.00')).toBeInTheDocument()

  await openTab('tools')
  await waitFor(() => expect(heading()).toBe(t('app.title')))
  await fireEvent.click(button(t('toolNames.board-foot')))
  expect(screen.getByLabelText(t('tools.boardFoot.costWithTaxes'))).toHaveTextContent('€0.00')
})

test('a failed save shows an alert that can be closed', async () => {
  render(App)
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()

  window.dispatchEvent(new Event('twwt-save-failed'))
  await tick()
  expect(screen.getByRole('alert')).toHaveTextContent(t('app.saveFailed'))

  await fireEvent.click(button(t('app.close')))
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('a save that fails while the app starts is reported too', async () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('full')
  })

  render(App)

  await waitFor(() => expect(screen.getByRole('alert')).toBeInTheDocument())
})

test('About has the contact, donation, licence, privacy and source links and the version', async () => {
  render(App)
  await openTab('about')

  expect(screen.getByRole('link', { name: t('about.contact') })).toHaveAttribute(
    'href',
    'mailto:woodworker.toolbox@gmail.com?subject=Contact%20from%20The%20WoodWorker%20Toolbox%20App',
  )
  const donation = screen.getByRole('link', { name: t('about.bmc') })
  expect(donation).toHaveAttribute('href', 'https://www.buymeacoffee.com/AOYQVGl')
  expect(donation).toHaveAttribute('target', '_blank')
  expect(donation).toHaveAttribute('rel', 'noopener')
  expect(screen.getByRole('link', { name: t('about.licenses') })).toHaveAttribute('href', 'third-party-licenses.txt')
  const privacy = screen.getByRole('link', { name: t('about.privacy') })
  expect(privacy).toHaveAttribute('href', 'privacy-notice.txt')
  expect(privacy).toHaveAttribute('target', '_blank')
  expect(privacy).toHaveAttribute('rel', 'noopener')
  const source = screen.getByRole('link', { name: t('about.source') })
  expect(source).toHaveAttribute('href', 'https://github.com/JasonMejane/the-woodworker-toolbox')
  expect(source).toHaveAttribute('target', '_blank')
  expect(source).toHaveAttribute('rel', 'noopener')
  expect(screen.getByText(`${t('about.version')} ${__APP_VERSION__}`)).toBeInTheDocument()
  expect(screen.getByText(t('about.iosHint'))).toBeInTheDocument()
})

test('keeps an install offer made before About is opened', async () => {
  render(App)
  window.dispatchEvent(new Event('beforeinstallprompt'))

  await openTab('about')

  expect(button(t('about.install'))).toBeInTheDocument()
})

test.each([
  ['granted', () => Promise.resolve(true)],
  ['refused', () => Promise.reject(new Error('no'))],
])('asks once for persistent storage (%s)', async (name, answer) => {
  const persist = vi.fn(answer)
  Object.defineProperty(navigator, 'storage', { value: { persist }, configurable: true })
  render(App)

  await openTab('settings')

  expect(persist).toHaveBeenCalledTimes(1)
})
