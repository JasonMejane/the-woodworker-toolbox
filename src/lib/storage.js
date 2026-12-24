const PREFIX = 'twwt-'

function getType(value) {
  if (Array.isArray(value)) return 'array'
  return value === null ? 'null' : typeof value
}

// shortcut: if this copy fails while a later, smaller save succeeds, the raw text is lost; block that key's saves if it ever happens
function writeRaw(key, text) {
  try {
    localStorage.setItem(PREFIX + key, text)
  } catch {
    window.dispatchEvent(new Event('twwt-save-failed'))
  }
}

function readRaw(key) {
  try {
    return localStorage.getItem(PREFIX + key)
  } catch {
    return null
  }
}

function parseAs(raw, fallback) {
  try {
    const value = JSON.parse(raw)
    return getType(value) === getType(fallback) ? { value } : null
  } catch {
    return null
  }
}

export function loadData(key, fallback) {
  const raw = readRaw(key)
  if (raw === null) return fallback
  const parsed = parseAs(raw, fallback)
  if (parsed) return parsed.value
  writeRaw(`${key}-corrupt`, raw)
  return fallback
}

export function saveData(key, value) {
  writeRaw(key, JSON.stringify(value))
}

// Without the reload, the next save here would erase what another window saved. A null key means all was cleared.
export function watchData(key, reload) {
  const listener = (event) => {
    if (event.key === null || event.key === PREFIX + key) reload()
  }
  window.addEventListener('storage', listener)
  return () => window.removeEventListener('storage', listener)
}
