import { evaluate, formatResult } from './evaluate.js'

const NEEDS_PRODUCT = ['sin(', 'cos(', 'tan(', 'asin(', 'acos(', 'atan(', '√(', 'π']

export function emptyState() {
  return { tokens: [], result: '', isDone: false, isError: false }
}

const editState = (tokens) => ({ ...emptyState(), tokens })

function appendToken(state, key) {
  const tokens = state.isDone ? [] : state.tokens
  const isImplied = NEEDS_PRODUCT.includes(key) && /^[0-9)]$/.test(tokens.at(-1))
  return editState([...tokens, ...(isImplied ? ['*'] : []), key])
}

function finish(state) {
  if (state.isDone || state.tokens.length === 0) return emptyState()
  const value = evaluate(state.tokens)
  if (value === null) return { ...state, result: '', isError: true }
  return { tokens: state.tokens, result: formatResult(value), isDone: true, isError: false }
}

const COMMANDS = {
  C: emptyState,
  '⌫': (state) => editState(state.tokens.slice(0, -1)),
  '=': finish,
}

export function pressKey(state, key) {
  const run = COMMANDS[key] ?? appendToken
  return run(state, key)
}
