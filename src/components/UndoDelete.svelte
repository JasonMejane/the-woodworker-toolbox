<script>
  import { flushSync } from 'svelte'

  let { items = $bindable(), onRestored, t } = $props()

  let removed = $state.raw(null)
  let restoredItems = $state.raw(null)

  const status = $derived(findStatus())

  function findStatus() {
    if (removed) return 'rowDeleted'
    return items === restoredItems ? 'rowRestored' : null
  }

  export function remove(item) {
    removed = { item, index: items.indexOf(item) }
    items = items.filter((other) => other !== item)
  }

  export function forget() {
    removed = null
    restoredItems = null
  }

  // Inserts into the current rows: another window may have changed them since the delete.
  function restore() {
    const { item, index } = removed
    flushSync(() => {
      items = [...items.slice(0, index), item, ...items.slice(index)]
      restoredItems = items
      removed = null
    })
    onRestored(item)
  }
</script>

<div class={{ undo: removed }}>
  <!-- key: a new element, so that a screen reader also reads a message that repeats. -->
  <p role="status">
    {#key removed}
      {#if status}<span>{t(`tools.common.status.${status}`)}</span>{/if}
    {/key}
  </p>
  {#if removed}
    <button type="button" class="button restore" onclick={restore}>{t('tools.common.list.restore')}</button>
  {/if}
</div>

<style>
  .undo {
    position: sticky;
    bottom: 0;
    z-index: 1;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-xs) var(--space-m);
    margin: var(--space-s) 0 var(--space-l);
    padding: var(--space-s) var(--space-m);
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    /* Masks the rows that would show between the bar and the edge of <main>. */
    box-shadow: 0 var(--space-l) var(--bg);
  }

  p {
    /* A long message wraps beside the button; the button wraps only with very large text. */
    flex: 1 1 5em;
    margin: 0;
    font-weight: 700;
  }

  :not(.undo) > p:has(span) {
    margin-bottom: var(--space-m);
  }

  /* Keeps a field reached with Tab clear of the bar. */
  :global(main):has(.undo) {
    scroll-padding-bottom: 6rem;
  }
</style>
