const MEMORY_SIZE = 15

export function addToMemory(memory, entry) {
  return [entry, ...memory].slice(0, MEMORY_SIZE)
}
