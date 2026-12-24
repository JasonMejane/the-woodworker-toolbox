<script>
  import Announcer from '../../components/Announcer.svelte'
  import NumberField from '../../components/NumberField.svelte'
  import { solveSpacing } from './solveSpacing.js'

  let { t, settings } = $props()

  const blank = { length: null, width: null, count: null, maxGap: null }
  let entry = $state({ ...blank })

  const unit = $derived(t(`tools.units.${settings.unitSystem}.base`))
  const solved = $derived(solveSpacing(entry))
  const shown = $derived(solved ?? { gap: 0, count: 0, centers: [] })
  const gapText = $derived(`${shown.gap} ${unit}`)
  const announcement = $derived(solved ? describeShown() : '')

  function label(key) {
    return t(`tools.spacing.${key}`) + t('tools.common.colon')
  }

  function describeShown() {
    if (shown.error) return t(`tools.spacing.${shown.error}`)
    return entry.maxGap > 0 ? `${label('numberOfElements')} ${shown.count}` : `${label('gap')} ${gapText}`
  }
</script>

<div class="panes">
  <div class="results">
    {#if shown.error}
      <p class="message">{t(`tools.spacing.${shown.error}`)}</p>
    {:else}
      <p>{label('gap')} <span class="value">{gapText}</span></p>
      <p>{label('numberOfElements')} <span class="value minor">{shown.count}</span></p>
    {/if}
  </div>

  <div>
    <div class="fields">
      <NumberField label={t('tools.spacing.length')} {unit} bind:value={entry.length} />
      <NumberField label={t('tools.spacing.elementWidth')} {unit} bind:value={entry.width} />
    </div>
    <div class="either">
      <NumberField
        label={t('tools.spacing.numberOfElements')}
        bind:value={() => entry.count, (count) => Object.assign(entry, { count, maxGap: null })}
      />
      <strong>{t('tools.spacing.or')}</strong>
      <NumberField
        label={t('tools.spacing.maxGap')}
        {unit}
        bind:value={() => entry.maxGap, (maxGap) => Object.assign(entry, { maxGap, count: null })}
      />
    </div>
    <div class="actions">
      <button type="button" class="button danger" onclick={() => (entry = { ...blank })}>{t('tools.common.buttons.clear')}</button>
    </div>
    {#if shown.centers?.length}
      <h2>{t('tools.spacing.centers')} ({unit})</h2>
      <ul style:--digits={Math.trunc(shown.centers.at(-1)).toString().length + 3}>
        {#each shown.centers as center, index (index)}
          <li>{center}</li>
        {/each}
      </ul>
    {/if}
  </div>
</div>
<Announcer text={announcement} />

<style>
  .minor {
    font-size: var(--size-h2);
  }

  ul {
    display: grid;
    /* Wide enough for the longest centre: its whole digits and two decimals. */
    grid-template-columns: repeat(auto-fill, minmax(min(100%, max(5em, var(--digits) * 1ch)), 1fr));
    gap: var(--space-xs) var(--space-s);
    margin: 0;
    padding: 0;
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

  @container (max-width: 16em) {
    .either {
      grid-template-columns: minmax(0, 1fr);
    }

    strong {
      line-height: inherit;
      text-align: center;
    }
  }
</style>
