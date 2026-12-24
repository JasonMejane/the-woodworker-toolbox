<script>
  let { items = $bindable(), columns, doneLabel, t } = $props()

  const createDraft = () => Object.fromEntries(columns.map(({ key, type }) => [key, type === 'number' ? null : '']))

  let draft = $state(createDraft())
  const pending = $derived(items.filter((item) => !item.checked))
  const done = $derived(items.filter((item) => item.checked))

  function addItem(event) {
    event.preventDefault()
    items = [...items, { ...draft, checked: false }]
    draft = createDraft()
  }

  function removeItem(removed) {
    items = items.filter((item) => item !== removed)
  }
</script>

{#snippet field(record, { key, type }, attributes)}
  {#if type === 'number'}
    <input type="number" step="any" inputmode="decimal" bind:value={record[key]} {...attributes} />
  {:else}
    <input type="text" bind:value={record[key]} {...attributes} />
  {/if}
{/snippet}

{#snippet rows(list)}
  <ul>
    {#each list as item (item)}
      <li>
        {#each columns as column (column.key)}
          {@render field(item, column, { 'aria-label': column.label, placeholder: column.label, readonly: item.checked })}
        {/each}
        <button
          type="button"
          class="button"
          aria-label={t(item.checked ? 'tools.common.list.uncheck' : 'tools.common.list.check')}
          onclick={() => (item.checked = !item.checked)}
        >
          {item.checked ? '↶' : '✓'}
        </button>
        <button type="button" class="button danger" aria-label={t('tools.common.list.remove')} onclick={() => removeItem(item)}>✕</button>
      </li>
    {/each}
  </ul>
{/snippet}

<form onsubmit={addItem}>
  {#each columns as column (column.key)}
    <label class={column.type}>{column.label}{@render field(draft, column, {})}</label>
  {/each}
  <button type="submit" class="button">{t('tools.common.list.add')}</button>
</form>

{@render rows(pending)}

{#if done.length}
  <h2>{doneLabel}</h2>
  {@render rows(done)}
{/if}

<style>
  form,
  li {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 8px;
  }

  label {
    display: flex;
    flex: 1 1 8em;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  label.number {
    flex: 0 1 6em;
  }

  ul {
    padding: 0;
    list-style: none;
  }

  li {
    margin-bottom: 8px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--border);
  }

  input {
    flex: 1;
    min-width: 0;
  }

  li input[type='text'] {
    flex: 1 1 7em;
  }

  li input[type='number'] {
    flex: 0 1 5em;
  }

  /* Keeps the two buttons together at the right when a narrow row wraps. */
  li .button:first-of-type {
    margin-left: auto;
  }

  input:read-only {
    color: var(--text-muted);
    border-style: dashed;
  }
</style>
