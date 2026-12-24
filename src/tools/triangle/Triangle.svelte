<script>
  import Announcer from '../../components/Announcer.svelte'
  import NumberField from '../../components/NumberField.svelte'
  import { parseNumber } from '../../lib/numbers.js'
  import { solveTriangle } from './solveTriangle.js'

  let { t, settings } = $props()

  let typed = $state({ a: null, b: null, c: null, x: null, y: null })

  const unit = $derived(t(`tools.units.${settings.unitSystem}.base`))
  const sizes = $derived(readSizes(typed))
  const result = $derived(solveTriangle(sizes))
  // Rows of the old screen: each side next to an angle.
  const fields = $derived([
    { key: 'a', label: 'A', unit },
    { key: 'x', label: 'x', unit: '°' },
    { key: 'b', label: 'B', unit },
    { key: 'y', label: 'y', unit: '°' },
    { key: 'c', label: 'C', unit },
  ])

  const errorText = $derived(result?.error && t(`tools.triangle.${result.error}`))
  const solved = $derived(result && !errorText ? [listValues(['a', 'b', 'c'], ` ${unit}`), listValues(['x', 'y'], '°')] : [])

  function listValues(keys, suffix) {
    return keys.map((key) => ({ key, name: suffix === '°' ? key : key.toUpperCase(), text: `${result[key]}${suffix}` }))
  }

  function describeFound() {
    const found = solved.flat().filter(({ key }) => result[key] !== sizes[key])
    return found.map(({ name, text }) => `${name} ${text}`).join(', ')
  }

  function readSizes(values) {
    return Object.fromEntries(Object.entries(values).map(([key, value]) => [key, Math.abs(parseNumber(value))]))
  }

  function clearFields() {
    typed = { a: null, b: null, c: null, x: null, y: null }
  }
</script>

<div class="panes">
  <div class="results">
    <img class="artwork" src="tools/right_triangle.svg" alt={t('tools.triangle.image')} />
    {#if errorText}
      <p class="message">{errorText}</p>
    {:else if result}
      <div class="solved">
        {#each solved as values, index (index)}
          <dl>
            {#each values as { key, name, text } (key)}
              <dt>{name}</dt>
              <dd class="value">{text}</dd>
            {/each}
          </dl>
        {/each}
      </div>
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
<Announcer text={errorText || describeFound()} />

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

  .solved,
  .message {
    flex: 1 1 7rem;
  }

  .value {
    font-size: var(--size-h2);
  }

  /* Little height, such as above the keyboard: the results replace the drawing, at the same
     height, and the angles go beside the sides. */
  @media (max-height: 30em) {
    .results {
      min-height: 6.125rem;
    }

    img {
      max-height: 5rem;
    }

    .results:has(.solved, .message) img {
      display: none;
    }

    .solved {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 0 var(--space-m);
    }

    dl {
      flex: 1 1 auto;
      column-gap: var(--space-s);
    }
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

  /* Large text: a side with decimals would be cut in half the width. */
  @container (max-width: 16em) {
    /* The angles wrap below the sides: five lines. */
    .results {
      min-height: 8.25rem;
    }

    .pairs {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  /* Wide screens: the drawing gets the full column, above the results. */
  @container (min-width: 45em) {
    img {
      flex-basis: 100%;
      max-width: 18rem;
    }
  }
</style>
