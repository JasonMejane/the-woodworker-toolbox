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

<div class="panes">
  <div class="results" aria-live="polite">
    <img class="artwork" src="tools/right_triangle.svg" alt={t('tools.triangle.image')} />
    {#if result?.error}
      <p class="message">{t(`tools.triangle.${result.error}`)}</p>
    {:else if result}
      <dl>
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

  <div>
    <p>{t('tools.triangle.desc')}</p>
    <div class="pairs">
      {#each fields as field (field.key)}
        <NumberField label={field.label} unit={field.unit} bind:value={typed[field.key]} />
      {/each}
    </div>
    <div class="actions">
      <button type="button" class="button danger" onclick={clearFields}>{t('tools.common.buttons.clear')}</button>
    </div>
  </div>
</div>

<style>
  .results {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-s) var(--space-l);
    /* Room for the five results, so that the fields do not move when they appear. */
    min-height: 9.5rem;
  }

  img {
    flex: 1 1 7rem;
    min-width: 0;
    max-width: 10rem;
    margin: 0 auto;
  }

  dl,
  .message {
    flex: 1 1 7rem;
  }

  .value {
    font-size: var(--size-h2);
  }

  /* This panel is taller than the room the shared layout keeps for it. */
  .pairs :global(input) {
    scroll-margin-top: 2.5rem;
  }

  .pairs {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: var(--space-m);
    margin-bottom: var(--space-l);
  }

  /* Wide screens: the drawing gets the full column, above the results. */
  @container (min-width: 45em) {
    img {
      flex-basis: 100%;
      max-width: 18rem;
    }
  }
</style>
