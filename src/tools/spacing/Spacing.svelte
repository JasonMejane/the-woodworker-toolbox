<script>
  import NumberField from '../../components/NumberField.svelte'
  import { solveSpacing } from './solveSpacing.js'

  let { t, settings } = $props()

  const blank = { length: null, width: null, count: null, maxGap: null }
  let entry = $state({ ...blank })

  const unit = $derived(t(`tools.units.${settings.unitSystem}.base`))
  const solved = $derived(solveSpacing(entry))
  const shown = $derived(solved ?? { gap: 0, count: 0, centers: [] })
</script>

<div class="panes">
  <div class="results" role="status">
    {#if shown.error}
      <p class="message">{t(`tools.spacing.${shown.error}`)}</p>
    {:else}
      <p>{t('tools.spacing.gap')}: <span class="value">{shown.gap} {unit}</span></p>
      <p>{t('tools.spacing.numberOfElements')}: <span class="value minor">{shown.count}</span></p>
      <p>{t('tools.spacing.centers')} ({unit})</p>
      <ul>
        {#each shown.centers as center, index (index)}
          <li>{center}</li>
        {/each}
      </ul>
    {/if}
  </div>

  <div>
    <div class="fields">
      <NumberField label={t('tools.spacing.length')} {unit} bind:value={entry.length} />
      <NumberField label={t('tools.spacing.elementWidth')} {unit} bind:value={entry.width} />
    </div>
    <div class="either">
      <NumberField label={t('tools.spacing.numberOfElements')} bind:value={entry.count} />
      <strong>{t('tools.spacing.or')}</strong>
      <NumberField label={t('tools.spacing.maxGap')} {unit} bind:value={entry.maxGap} />
    </div>
    <div class="actions">
      <button type="button" class="button danger" onclick={() => (entry = { ...blank })}>{t('tools.common.buttons.clear')}</button>
    </div>
  </div>
</div>

<style>
  .results {
    /* Room for the centres, so that the field being typed in does not move when they appear. */
    min-height: 11.5rem;
  }

  .minor {
    font-size: var(--size-h2);
  }

  ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(5em, 1fr));
    gap: 0 var(--space-s);
    /* Stacked above the fields, up to 1,000 centres scroll here. */
    max-height: 5rem;
    margin: 0;
    padding: 0;
    overflow-y: auto;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    text-align: right;
    list-style: none;
  }

  .either {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: end;
    gap: var(--space-m);
    margin-bottom: var(--space-l);
  }

  strong {
    line-height: var(--control);
  }

  /* This panel is taller than the room the shared layout keeps for it. */
  .panes :global(input) {
    scroll-margin-top: 6rem;
  }

  @container (max-width: 16em) {
    .either {
      grid-template-columns: minmax(0, 1fr);
    }

    strong {
      line-height: inherit;
      text-align: center;
    }
  }

  @container (min-width: 32em) {
    .results {
      min-height: 0;
    }

    ul {
      max-height: none;
    }
  }
</style>
