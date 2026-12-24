const normalizeName = (name) => name.trim().toLowerCase()

export function findSpecies(species, name) {
  return species.find((entry) => normalizeName(entry.name) === normalizeName(name))
}

export function saveSpecies(species, entry) {
  const saved = { ...entry, name: entry.name.trim() }
  const existing = findSpecies(species, saved.name)
  if (!existing) return [...species, saved]
  return species.map((other) => (other === existing ? saved : other))
}
