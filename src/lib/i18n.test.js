import { expect, test } from 'vitest'
import en from '../i18n/en.json'
import fr from '../i18n/fr.json'
import { createTranslator, detectLanguage } from './i18n.js'

const listTexts = (node, prefix = '') =>
  Object.entries(node).flatMap(([key, value]) =>
    typeof value === 'string' ? [[prefix + key, value]] : listTexts(value, `${prefix}${key}.`),
  )

const listPaths = (dictionary) =>
  listTexts(dictionary)
    .map(([path]) => path)
    .sort()

test('both languages have the same keys and no empty text', () => {
  expect(listPaths(fr)).toEqual(listPaths(en))
  const empty = [...listTexts(en), ...listTexts(fr)].filter(([, text]) => !text.trim())
  expect(empty).toEqual([])
})

test.each([
  ['fr', 'fr'],
  ['fr-CA', 'fr'],
  ['FR-fr', 'fr'],
  ['de', 'en'],
  ['en-US', 'en'],
  [undefined, 'en'],
])('detects %s as %s', (browserLanguage, lang) => {
  expect(detectLanguage(browserLanguage)).toBe(lang)
})

test('translates a path in the chosen language', () => {
  expect(createTranslator('en')('tools.spacing.gap')).toBe('Gap size')
  expect(createTranslator('fr')('toolNames.board-foot')).toBe('Calcul Pied Mesure de Planche')
})

test.each(['tools.nothing', 'nothing.at.all', 'tools.spacing'])('returns the unknown path %s', (path) => {
  expect(createTranslator('en')(path)).toBe(path)
})

test('falls back to English for an unknown language', () => {
  expect(createTranslator('de')('app.back')).toBe('Back')
})
