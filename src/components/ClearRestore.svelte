<script>
  let { value = $bindable(), t, clearLabel = t('tools.common.buttons.clear'), restoreLabel = t('tools.common.buttons.restore') } = $props()

  let cleared = $state.raw(null)
  const isEmpty = $derived(value.length === 0)

  function clearValue() {
    cleared = value
    value = Array.isArray(value) ? [] : ''
  }

  function restoreValue() {
    value = cleared
    cleared = null
  }
</script>

{#if isEmpty && cleared !== null}
  <button type="button" class="button" onclick={restoreValue}>{restoreLabel}</button>
{:else}
  <button type="button" class="button danger" disabled={isEmpty} onclick={clearValue}>{clearLabel}</button>
{/if}
