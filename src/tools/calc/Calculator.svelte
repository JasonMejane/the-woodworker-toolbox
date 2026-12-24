<script>
  import { tick } from 'svelte'
  import ClearRestore from '../../components/ClearRestore.svelte'
  import { loadData, saveData, watchData } from '../../lib/storage.js'
  import { emptyState, pressKey } from './keypad.js'
  import { formatTokens, FUNCTION_KEYS, MAIN_KEYS } from './keys.js'
  import { addToMemory } from './memory.js'

  let { t } = $props()

  let display
  let history
  let historyTitle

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
    display.scrollIntoView({ block: 'nearest' })
  }

  async function removeEntry(removed) {
    const index = memory.indexOf(removed)
    storeMemory(memory.filter((entry) => entry !== removed))
    await tick()
    const deleteButtons = history.querySelectorAll('.danger')
    const next = deleteButtons[index] ?? deleteButtons[index - 1] ?? historyTitle
    next.focus()
  }
</script>

<div class="calculator">
  <div class="machine">
    <div class="results display" bind:this={display}>
      <div class="formula">
        <abbr title={t('tools.calc.degreesHint')}>{t('tools.calc.degrees')}</abbr>
        <div class="expression">
          <output>{formatTokens(calculation.tokens)}<span aria-hidden="true">_</span></output>
        </div>
      </div>
      <output class={calculation.isError ? 'message' : 'value'}>{calculation.isError ? t('tools.calc.error') : calculation.result}</output>
    </div>

    {#each [FUNCTION_KEYS, MAIN_KEYS] as keys, index (index)}
      <div class="keypad">
        {#each keys as { key, label, nameKey, kind } (key)}
          <button
            type="button"
            class={['button', kind, { primary: kind === 'equals', danger: kind === 'clear', zero: key === '0' }]}
            aria-label={nameKey && t(nameKey)}
            onclick={() => press(key)}
          >
            {label}
          </button>
        {/each}
      </div>
    {/each}
  </div>

  <div>
    <div class="history-header">
      <h2 bind:this={historyTitle} tabindex="-1">{t('tools.calc.memory')}</h2>
      <ClearRestore bind:value={() => memory, storeMemory} {t} clearLabel={t('tools.calc.clearMemory')} />
    </div>
    <ul class="list" bind:this={history}>
      {#each memory as entry (entry)}
        <li>
          <span class="entry">{formatTokens(entry.tokens)} = <strong>{entry.result}</strong></span>
          <button type="button" class="button reuse" aria-label={t('tools.calc.load')} onclick={() => reuseEntry(entry)}>↷</button>
          <button type="button" class="button danger" aria-label={t('tools.calc.remove')} onclick={() => removeEntry(entry)}>✕</button>
        </li>
      {/each}
    </ul>
  </div>
</div>

<style>
  .calculator,
  .machine {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-m);
  }

  /* A fixed height: the keys never move while typing. */
  .display {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    height: min(9.5rem, max(30svh, 170px));
    margin: 0;
    text-align: right;
    scroll-margin-top: var(--space-l);
  }

  .display > output {
    flex: none;
  }

  output {
    overflow-wrap: anywhere;
  }

  .formula {
    display: flex;
    justify-content: space-between;
    gap: var(--space-s);
    min-height: 0;
  }

  /* Reversed: a long expression stays scrolled to its end. */
  .expression {
    display: flex;
    flex-direction: column-reverse;
    min-width: 0;
    overflow-y: auto;
    font-size: 1.375rem;
    line-height: 1.4;
  }

  abbr {
    color: var(--text-muted);
    font-size: var(--size-small);
  }

  .keypad {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    grid-auto-rows: 1fr;
    gap: var(--space-xs);
  }

  .keypad:has(.function) {
    grid-template-columns: repeat(6, minmax(0, 1fr));
  }

  .keypad .button {
    min-width: 0;
    min-height: 52px;
    padding: 0;
    font-size: 1.25rem;
    hyphens: none;
  }

  .keypad:has(.function) .button {
    font-size: 0.9375rem;
    font-weight: 600;
    color: var(--text);
    border-color: var(--border);
  }

  .keypad .digit {
    color: var(--text);
    background: var(--surface);
    border-color: var(--border);
  }

  /* The symbol is wider than its key in large text. */
  .keypad .backspace {
    font-size: min(1.25rem, 9cqi);
  }

  .zero,
  .equals {
    grid-column: span 2;
  }

  .history-header {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-s);
  }

  h2 {
    margin: 0;
  }

  li {
    position: relative;
  }

  .entry {
    flex: 1;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  /* The whole row reuses the calculation, except the delete button. */
  .reuse::after {
    position: absolute;
    inset: 0;
    content: '';
  }

  li .danger {
    position: relative;
    z-index: 1;
  }

  /* Large text: three columns, or the names of the functions are cut. */
  @container (max-width: 17em) {
    .keypad:has(.function) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  @media (max-height: 700px) {
    .keypad .button {
      min-height: 46px;
    }
  }

  @media (max-height: 480px) {
    @container (min-width: 32em) {
      .machine {
        grid-template: 'display main' 1fr 'functions main' auto / minmax(0, 6fr) minmax(0, 5fr);
      }

      .display {
        height: 8.5rem;
      }

      .keypad .button {
        min-height: 48px;
      }

      .keypad:last-child {
        grid-area: main;
      }
    }
  }

  /* Small phones held sideways: the functions go below, in the full width. */
  @media (max-height: 480px) {
    @container (24em <= width < 32em) {
      .machine {
        grid-template: 'display main' 'functions functions' / minmax(0, 2fr) minmax(236px, 3fr);
        gap: var(--space-s);
      }

      /* As high as four rows of keys. */
      .display {
        height: 188px;
      }

      .keypad .button {
        min-height: 44px;
      }

      .keypad:has(.function) {
        grid-area: functions;
      }

      .keypad:last-child {
        grid-area: main;
      }
    }
  }

  @media (min-height: 481px) {
    @container (min-width: 32em) {
      .calculator {
        grid-template-columns: minmax(0, 28rem) minmax(14rem, 1fr);
        column-gap: var(--space-xl);
      }

      .machine {
        position: sticky;
        top: 0;
        align-self: start;
      }
    }
  }
</style>
