<script>
  import ClearRestore from '../../components/ClearRestore.svelte'
  import { loadData, saveData, watchData } from '../../lib/storage.js'
  import { emptyState, pressKey } from './keypad.js'
  import { KEYS } from './keys.js'
  import { addToMemory } from './memory.js'

  let { t } = $props()

  let calculation = $state.raw(emptyState())
  const loadMemory = () => loadData('calcMemory', []).filter((entry) => Array.isArray(entry?.tokens))
  let memory = $state.raw(loadMemory())

  $effect(() => watchData('calcMemory', () => (memory = loadMemory())))

  function storeMemory(entries) {
    memory = entries
    saveData('calcMemory', entries)
  }

  function press(key) {
    calculation = pressKey(calculation, key)
    if (key !== '=' || !calculation.isDone) return
    storeMemory(addToMemory(memory, { tokens: calculation.tokens, result: calculation.result }))
  }

  function reuseEntry({ tokens, result }) {
    calculation = { ...emptyState(), tokens: [...tokens], result }
  }

  function removeEntry(removed) {
    storeMemory(memory.filter((entry) => entry !== removed))
  }
</script>

<div class="results">
  <abbr title={t('tools.calc.degreesHint')}>{t('tools.calc.degrees')}</abbr>
  <output class="display">{calculation.tokens.join('')}<span aria-hidden="true">_</span></output>
  <output class={calculation.isError ? 'message' : 'value'}>{calculation.isError ? t('tools.calc.error') : calculation.result}</output>
</div>

<div class="keypad">
  {#each KEYS as { key, label, nameKey, kind, column } (key)}
    <button type="button" class="button {kind}" style:grid-column={column} aria-label={nameKey && t(nameKey)} onclick={() => press(key)}>
      {label}
    </button>
  {/each}
</div>

<h2>{t('tools.calc.memory')}</h2>
<ClearRestore bind:value={() => memory, storeMemory} {t} clearLabel={t('tools.calc.clearMemory')} />
<ul>
  {#each memory as entry (entry)}
    <li>
      <span class="entry">{entry.tokens.join('')} = {entry.result}</span>
      <button type="button" class="button" aria-label={t('tools.calc.load')} onclick={() => reuseEntry(entry)}>↷</button>
      <button type="button" class="button danger" aria-label={t('tools.calc.remove')} onclick={() => removeEntry(entry)}>✕</button>
    </li>
  {/each}
</ul>

<style>
  output {
    display: block;
    min-height: 1.6em;
    overflow-wrap: anywhere;
  }

  .value,
  .message {
    text-align: right;
  }

  abbr {
    color: var(--text-muted);
    font-size: 0.8em;
  }

  .keypad {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 6px;
  }

  .keypad .button {
    min-width: 0;
    padding: 0;
  }

  @media (max-width: 359px) {
    .keypad {
      gap: 4px;
    }

    .keypad .button {
      font-size: 0.85em;
    }
  }

  .function {
    color: var(--success);
    border-color: var(--success);
  }

  .operator,
  .digit,
  .backspace {
    color: var(--text);
    border-color: var(--border);
  }

  .digit {
    background: var(--surface);
  }

  .clear {
    color: var(--danger-text);
    border-color: var(--danger-text);
  }

  .equals {
    color: var(--surface);
    background: var(--accent);
  }

  ul {
    padding: 0;
    list-style: none;
  }

  li {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }

  .entry {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }
</style>
