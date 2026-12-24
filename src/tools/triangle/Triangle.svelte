<script>
  import NumberField from '../../components/NumberField.svelte'
  import { parseNumber } from '../../lib/numbers.js'
  import { solveTriangle } from './solveTriangle.js'

  let { t, settings } = $props()

  let typed = $state({ a: null, b: null, c: null, x: null, y: null })

  const unit = $derived(t(`tools.units.${settings.unitSystem}.base`))
  const result = $derived(solveTriangle(readSizes(typed)))
  // Rows of the old screen: each side next to an angle.
  const fields = $derived([
    { key: 'a', label: 'A', unit },
    { key: 'x', label: 'x', unit: '°' },
    { key: 'b', label: 'B', unit },
    { key: 'y', label: 'y', unit: '°' },
    { key: 'c', label: 'C', unit },
  ])

  function readSizes(values) {
    return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, Math.abs(parseNumber(value))]))
  }

  function clearFields() {
    typed = { a: null, b: null, c: null, x: null, y: null }
  }
</script>

<img class="artwork" src="tools/right_triangle.svg" alt={t('tools.triangle.image')} />
<p>{t('tools.triangle.desc')}</p>

<div class="pairs">
  {#each fields as field (field.key)}
    <NumberField label={field.label} unit={field.unit} bind:value={typed[field.key]} />
  {/each}
</div>

<button type="button" class="button danger" onclick={clearFields}>{t('tools.common.buttons.clear')}</button>

<div aria-live="polite">
  {#if result?.error}
    <p class="message">{t(`tools.triangle.${result.error}`)}</p>
  {:else if result}
    <dl class="results">
      {#each ['a', 'b', 'c'] as side (side)}
        <dt>{side.toUpperCase()}</dt>
        <dd class="value">{result[side]} {unit}</dd>
      {/each}
      {#each ['x', 'y'] as angle (angle)}
        <dt>{angle}</dt>
        <dd class="value">{result[angle]}°</dd>
      {/each}
    </dl>
  {/if}
</div>

<style>
  img {
    display: block;
    width: 40%;
    margin: 0 auto;
  }

  .pairs {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    margin-bottom: 12px;
  }

  .pairs > :global(*) {
    min-width: 0;
  }

  .pairs :global(input) {
    width: 100%;
  }

  dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 4px 12px;
  }

  dd {
    margin: 0;
  }
</style>
