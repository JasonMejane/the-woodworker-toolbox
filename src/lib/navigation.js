const TABS = ['settings', 'about']

/**
 * @param {string} hash
 * @param {string[]} toolKeys
 * @returns {{ name: 'tools' | 'settings' | 'about' | 'tool', toolKey?: string }}
 */
export function parseView(hash, toolKeys) {
  const key = hash.replace('#', '')
  if (toolKeys.includes(key)) return { name: 'tool', toolKey: key }
  if (TABS.includes(key)) return { name: /** @type {'settings' | 'about'} */ (key) }
  return { name: 'tools' }
}

// pushState and replaceState fire no event of their own
function announceView() {
  window.dispatchEvent(new Event('hashchange'))
}

export function openTool(key) {
  history.pushState({ fromList: true }, '', `#${key}`)
  announceView()
}

export function showTab(name) {
  const address = TABS.includes(name) ? `#${name}` : location.pathname + location.search
  history.replaceState(null, '', address)
  announceView()
}

export function leaveTool() {
  if (history.state?.fromList) return history.back()
  showTab('tools')
}
