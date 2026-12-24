<script>
  import { flushSync } from 'svelte'

  let { items = $bindable(), onRestored, t } = $props()

  let removed = $state.raw(null)
  let restoredItems = $state.raw(null)
  let bar
  let width = window.innerWidth

  const status = $derived(findStatus())

  function findStatus() {
    if (removed) return 'rowDeleted'
    return items === restoredItems ? 'rowRestored' : null
  }

  // Near its end, a shorter list would scroll by itself and put another row under the next tap.
  function changeWithoutScroll(change) {
    const main = bar.closest('main')
    const position = main?.scrollTop
    releaseHeight()
    flushSync(change)
    const lost = position - main?.scrollTop
    if (!(lost > 0)) return
    bar.parentElement.style.minHeight = `${bar.parentElement.offsetHeight + lost}px`
    main.scrollTop = position
  }

  const releaseHeight = () => (bar.parentElement.style.minHeight = '')

  // The keyboard of a phone also resizes the window, but only its height.
  function releaseOnRotation() {
    if (window.innerWidth === width) return
    width = window.innerWidth
    releaseHeight()
  }

  export function remove(item) {
    changeWithoutScroll(() => {
      removed = { item, index: items.indexOf(item) }
      items = items.filter((other) => other !== item)
    })
  }

  export function forget() {
    releaseHeight()
    removed = null
    restoredItems = null
  }

  // Inserts into the current rows: another window may have changed them since the delete.
  function restore() {
    const { item, index } = removed
    releaseHeight()
    flushSync(() => {
      items = [...items.slice(0, index), item, ...items.slice(index)]
      restoredItems = items
      removed = null
    })
    onRestored(item)
  }
</script>

<svelte:window onresize={releaseOnRotation} />

<div class={{ undo: removed }} bind:this={bar}>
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
