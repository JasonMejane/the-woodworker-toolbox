<script>
  let { value = $bindable(), t, clearLabel = t('tools.common.buttons.clear'), restoreLabel = t('tools.common.buttons.restore') } = $props()

  let cleared = $state.raw(null)
  const isEmpty = $derived(value.length === 0)
  const canRestore = $derived(isEmpty && cleared !== null)

  function clearValue() {
    cleared = value
    value = Array.isArray(value) ? [] : ''
  }

  function restoreValue() {
    value = cleared
    cleared = null
  }
</script>

<!-- A single button for both: replacing it would lose the keyboard focus. -->
<button
  type="button"
  class={['button', { danger: !canRestore }]}
  disabled={isEmpty && !canRestore}
  onclick={canRestore ? restoreValue : clearValue}
>
  {canRestore ? restoreLabel : clearLabel}
</button>
