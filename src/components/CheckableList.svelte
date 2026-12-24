<script>
  import { flushSync } from 'svelte'
  import ClearRestore from './ClearRestore.svelte'
  import UndoDelete from './UndoDelete.svelte'

  let { items = $bindable(), columns, doneLabel, t } = $props()

  const createDraft = () => Object.fromEntries(columns.map(({ key, type }) => [key, type === 'number' ? null : '']))
  const joinLines = (text) => text.replace(/[\r\n]+/g, ' ')

  let draft = $state(createDraft())
  let addNotice = $state.raw(null)
  let root
  let undo

  const textColumns = $derived(columns.filter(({ type }) => type !== 'number'))
  const numberColumns = $derived(columns.filter(({ type }) => type === 'number'))
  const pending = $derived(items.filter((item) => !item.checked))
  const done = $derived(items.filter((item) => item.checked))

  const isBlank = (row) => columns.every(({ key }) => String(row[key] ?? '').trim() === '')

  function addItem(event) {
    event.preventDefault()
    event.currentTarget.querySelector('input').focus()
    if (isBlank(draft)) {
      addNotice = { key: 'blankRow' }
      return
    }
    items = [...items, { ...draft, checked: false }]
    draft = createDraft()
    addNotice = { key: 'added' }
  }

  // Runs the change, which takes the button's row away, then focuses the same button of a neighbour.
  function changeAndRefocus(button, selector, change) {
    const row = button.closest('li')
    const neighbour = row.nextElementSibling ?? row.previousElementSibling ?? root
    flushSync(change)
    const target = neighbour.querySelector(selector) ?? root.querySelector('.restore')
    target.focus()
  }

  function removeItem(event, item) {
    changeAndRefocus(event.currentTarget, '.remove', () => {
      undo.remove(item)
      addNotice = null
    })
  }

  function toggleItem(event, item) {
    changeAndRefocus(event.currentTarget, '.check', () => (item.checked = !item.checked))
  }

  function focusItem(item) {
    const position = [...pending, ...done].indexOf(item)
    root.querySelectorAll('.check')[position].focus()
  }

  function replaceItems(next) {
    items = next
    undo.forget()
    addNotice = null
  }
</script>

{#snippet numberInput(record, key, attributes)}
  <input type="number" step="any" inputmode="decimal" bind:value={record[key]} {...attributes} />
{/snippet}

{#snippet rows(list)}
  <ul class="list">
    {#each list as item (item)}
      <li>
        <div class="texts">
          {#each textColumns as { key, label } (key)}
            <!-- The hidden copy of the text gives the textarea its height. -->
            <div class="growing" data-text={item[key]}>
              <textarea
                rows="1"
                aria-label={label}
                placeholder={label}
                readonly={item.checked}
                bind:value={() => item[key], (text) => (item[key] = joinLines(text))}
                onkeydown={(event) => event.key === 'Enter' && event.preventDefault()}></textarea>
            </div>
          {/each}
        </div>
        <div class="numbers">
          {#each numberColumns as { key, label } (key)}
            {@render numberInput(item, key, { 'aria-label': label, placeholder: label, readonly: item.checked })}
          {/each}
        </div>
        <div class="buttons">
          <button
            type="button"
            class="button check"
            aria-label={t(item.checked ? 'tools.common.list.uncheck' : 'tools.common.list.check')}
            onclick={(event) => toggleItem(event, item)}
          >
            {item.checked ? '↶' : '✓'}
          </button>
          <button
            type="button"
            class="button danger remove"
            aria-label={t('tools.common.list.remove')}
            onclick={(event) => removeItem(event, item)}
          >
            ✕
          </button>
        </div>
      </li>
    {/each}
  </ul>
{/snippet}

<div class="checkable" bind:this={root}>
  <form onsubmit={addItem}>
    <div class="texts">
      {#each textColumns as { key, label } (key)}
        <label class="field">{label}<input type="text" bind:value={draft[key]} /></label>
      {/each}
    </div>
    <div class="numbers">
      {#each numberColumns as { key, label } (key)}
        <label class="field">{label}{@render numberInput(draft, key, {})}</label>
      {/each}
    </div>
    <button type="submit" class="button primary">{t('tools.common.list.add')}</button>
  </form>

  <!-- key: a new element, so that a screen reader also reads a message that repeats. -->
  <p class="notice" role="status">
    {#key addNotice}
      {#if addNotice}
        <span class={{ message: addNotice.key === 'blankRow' }}>{t(`tools.common.status.${addNotice.key}`)}</span>
      {/if}
    {/key}
  </p>

  {#if !items.length}
    <p class="empty">{t('tools.common.list.empty')}</p>
  {/if}

  {#if pending.length}
    {@render rows(pending)}
  {/if}

  {#if done.length}
    <h2>{doneLabel}</h2>
    {@render rows(done)}
  {/if}

  <UndoDelete bind:this={undo} bind:items onRestored={focusItem} {t} />

  <ClearRestore bind:value={() => items, replaceItems} {t} restoreLabel={t('tools.common.list.restoreAll')} />
</div>

<style>
  form,
  li {
    flex-wrap: wrap;
  }

  form {
    display: flex;
    align-items: end;
    gap: var(--space-s);
  }

  .texts,
  .numbers,
  .buttons {
    display: flex;
    gap: var(--space-s);
    min-width: 0;
  }

  .texts {
    flex: 1 0 100%;
  }

  .texts > * {
    flex: 1 1 0;
    min-width: 0;
  }

  .numbers {
    flex: 1 1 8.5em;
  }

  /* A price needs more room than a quantity. */
  .numbers > * {
    flex: 3 1 0;
    min-width: 0;
  }

  .numbers > :last-child {
    flex-grow: 2;
  }

  /* Far enough apart that a thumb aiming at one cannot hit the other. */
  .buttons {
    flex: none;
    gap: var(--space-xl);
    margin-left: auto;
  }

  .buttons .button {
    padding: 0;
  }

  .growing {
    display: grid;
  }

  .growing::after,
  textarea {
    grid-area: 1 / 1;
    width: 100%;
    min-width: 0;
    padding: calc((var(--control) - 1.45em) / 2 - 1px) var(--space-m);
    font: inherit;
    hyphens: manual;
    overflow-wrap: break-word;
    white-space: pre-wrap;
  }

  .growing::after {
    content: attr(data-text) ' ';
    box-sizing: border-box;
    border: 1px solid transparent;
    visibility: hidden;
  }

  textarea {
    overflow: hidden;
    resize: none;
  }

  :read-only:is(input, textarea) {
    color: var(--text-muted);
    background: transparent;
    border-color: transparent;
  }

  .empty {
    color: var(--text-muted);
  }

  /* The width of <main>, in em: larger text keeps the rows on two lines. */
  @container (min-width: 28em) {
    form,
    li {
      flex-wrap: nowrap;
    }

    .texts {
      flex: 1 1 0;
    }

    .numbers {
      flex: 0 0 9.5em;
    }

    li input {
      padding: 0 var(--space-s);
    }
  }
</style>
