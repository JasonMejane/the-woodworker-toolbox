// Serves dist/, lets the service worker install, stops the server and uses the app.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright'
import { preview } from 'vite'

const readText = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8')
const en = JSON.parse(await readText('src/i18n/en.json'))
const { headers: hostingRules } = JSON.parse(await readText('vercel.json'))
const toolNames = Object.values(en.toolNames)
const NOTE = 'Buy 3 oak boards'

let failures = 0

async function check(label, run) {
  try {
    await run()
    console.log(`ok    ${label}`)
  } catch (error) {
    failures += 1
    console.log(`FAIL  ${label}: ${error.message.split('\n')[0]}`)
  }
}

// The preview server ignores vercel.json, and the notice's accents need its charset.
const hostingHeaders = {
  name: 'hosting-headers',
  configurePreviewServer({ middlewares }) {
    middlewares.use((request, response, next) => {
      const rule = hostingRules.find(({ source }) => source === request.url.split('?')[0])
      rule?.headers.forEach(({ key, value }) => response.setHeader(key, value))
      next()
    })
  },
}

async function startServer() {
  const server = await preview({ logLevel: 'silent', plugins: [hostingHeaders] })
  const stop = () => {
    if (!server.httpServer.listening) return
    server.httpServer.closeAllConnections()
    return new Promise((resolve) => server.httpServer.close(resolve))
  }
  return { url: server.resolvedUrls.local[0], stop }
}

function watchTraffic(context, origin) {
  const errors = []
  const external = []
  context.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
  context.on('weberror', (webError) => errors.push(webError.error().message))
  context.on('request', (request) => new URL(request.url()).origin !== origin && external.push(request.url()))
  return { errors, external }
}

const button = (page, name) => page.getByRole('button', { name, exact: true })

async function loadImageWidths(images) {
  return Promise.all(
    images.map(async (image) => {
      await image.decode().catch(() => {})
      return image.naturalWidth
    }),
  )
}

async function checkImages(page, selector, count) {
  await page.locator(selector).first().waitFor()
  const widths = await page.locator(selector).evaluateAll(loadImageWidths)
  assert.equal(widths.length, count, `${widths.length} images instead of ${count}`)
  assert.ok(
    widths.every((width) => width > 0),
    `widths ${widths.join(',')}`,
  )
}

async function readManifest(page) {
  const address = await page.locator('link[rel="manifest"]').evaluate((link) => link.href)
  const response = await page.request.get(address)
  return { address, manifest: await response.json() }
}

async function checkManifestIcon(page, url) {
  const width = await page.evaluate(async (source) => {
    const image = new Image()
    image.src = source
    await image.decode()
    return image.naturalWidth
  }, url)
  assert.ok(width > 0, url)
}

async function checkManifest(page, appUrl) {
  const { address, manifest } = await readManifest(page)
  await check('manifest: name', () => assert.equal(manifest.name, en.app.title))
  await check('manifest: start address', () => assert.equal(new URL(manifest.start_url, address).href, appUrl))
  await check('manifest: icons load', async () => {
    assert.ok(manifest.icons.length > 0, 'no icon')
    for (const icon of manifest.icons) await checkManifestIcon(page, new URL(icon.src, address).href)
  })
}

async function writeNote(page) {
  await button(page, en.toolNames['note-pad']).click()
  await page.getByRole('textbox', { name: en.toolNames['note-pad'] }).fill(NOTE)
  await button(page, en.app.back).click()
}

async function openTool(page, name) {
  await button(page, name).click()
  await page.getByRole('heading', { level: 1, name }).waitFor()
  await page.locator('main > :not([hidden])').first().waitFor()
}

async function visitTool(page, name, inTool) {
  await openTool(page, name)
  await inTool?.(page)
  await button(page, en.app.back).click()
}

async function checkTriangle(page) {
  await check('triangle image loads', () => checkImages(page, 'main img', 1))
}

async function checkCalculator(page) {
  await check('calculator: 1+(2+3)^2 = 26', async () => {
    for (const key of ['1', '+', '(', '2', '+', '3', ')', en.tools.calc.power, '2', '=']) await button(page, key).click()
    await page.locator('output.value', { hasText: /^26$/ }).waitFor()
  })
}

async function checkNote(page) {
  await check('note is still there', async () => {
    assert.equal(await page.getByRole('textbox', { name: en.toolNames['note-pad'] }).inputValue(), NOTE)
  })
}

const IN_TOOL = {
  [en.toolNames.triangle]: checkTriangle,
  [en.toolNames.calc]: checkCalculator,
  [en.toolNames['note-pad']]: checkNote,
}

async function checkTools(page) {
  await check('10 tools listed', () => assert.equal(toolNames.length, 10))
  await check('tool icons load', () => checkImages(page, 'main li img', toolNames.length))
  for (const name of toolNames) {
    await check(`opens: ${name}`, () => visitTool(page, name, IN_TOOL[name]))
  }
}

async function checkTextFile(page, linkName, file) {
  const [popup] = await Promise.all([page.waitForEvent('popup'), page.getByRole('link', { name: linkName }).click()])
  const expected = (await readText(`public/${file}`)).split('\n')[0]
  await popup.getByText(expected).first().waitFor()
  await popup.close()
}

async function checkTabs(page) {
  await check('opens: Settings', async () => {
    await button(page, en.tabs.settings.button).click()
    await page.getByLabel(en.settings.lang).waitFor()
  })
  await check('opens: About', async () => {
    await button(page, en.tabs.about.button).click()
    await page.getByRole('link', { name: en.about.licenses }).waitFor()
  })
  await check('licence file opens', () => checkTextFile(page, en.about.licenses, 'third-party-licenses.txt'))
  await check('privacy notice opens', () => checkTextFile(page, en.about.privacy, 'privacy-notice.txt'))
}

async function disableHttpCache(page) {
  // Otherwise the browser's own cache could hide a file the service worker misses.
  const session = await page.context().newCDPSession(page)
  await session.send('Network.enable')
  await session.send('Network.setCacheDisabled', { cacheDisabled: true })
}

async function runChecks(page, server) {
  await page.goto(server.url)
  await page.waitForFunction(() => navigator.serviceWorker.controller)
  console.log(`ok    service worker controls ${server.url}`)
  await checkManifest(page, server.url)
  await writeNote(page)
  await server.stop()
  await disableHttpCache(page)
  await check('reloads with the server stopped', async () => {
    await page.reload()
    await button(page, en.toolNames.calc).waitFor()
  })
  await checkTools(page)
  await checkTabs(page)
}

async function main() {
  const server = await startServer()
  let browser
  try {
    browser = await chromium.launch()
    const context = await browser.newContext({ locale: 'en-US' })
    context.setDefaultTimeout(5000)
    const traffic = watchTraffic(context, new URL(server.url).origin)
    await runChecks(await context.newPage(), server)
    await check('no console error', () => assert.equal(traffic.errors.length, 0, traffic.errors.join(' | ')))
    await check('no request to another site', () => assert.equal(traffic.external.length, 0, traffic.external.join(' | ')))
  } finally {
    await browser?.close()
    await server.stop()
  }
}

await check('offline check ran to the end', main)
process.exitCode = failures ? 1 : 0
