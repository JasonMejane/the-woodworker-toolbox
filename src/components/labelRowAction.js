// The number tells apart rows with the same name, and stands in for a missing one.
export function labelRowAction(t, action, position, name) {
  const label = `${t(`tools.common.list.${action}`)} ${position}`
  return name ? `${label}${t('tools.common.colon')} ${name}` : label
}
