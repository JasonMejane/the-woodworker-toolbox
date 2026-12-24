import en from '../i18n/en.json'
import fr from '../i18n/fr.json'

const dictionaries = { en, fr }

export function detectLanguage(browserLanguage) {
  const [primary] = String(browserLanguage).toLowerCase().split('-')
  return primary === 'fr' ? 'fr' : 'en'
}

export function createTranslator(lang) {
  const dictionary = dictionaries[lang] ?? en
  return function translate(path) {
    const text = path.split('.').reduce((node, key) => node?.[key], dictionary)
    return typeof text === 'string' ? text : path
  }
}
