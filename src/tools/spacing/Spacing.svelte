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

<div class="fields">
  <NumberField label={t('tools.spacing.length')} {unit} bind:value={entry.length} />
  <NumberField label={t('tools.spacing.elementWidth')} {unit} bind:value={entry.width} />
</div>
<div class="either">
  <NumberField label={t('tools.spacing.numberOfElements')} bind:value={entry.count} />
  <strong>{t('tools.spacing.or')}</strong>
  <NumberField label={t('tools.spacing.maxGap')} {unit} bind:value={entry.maxGap} />
</div>

<div class="results" role="status">
  {#if shown.error}
    <p class="message">{t(`tools.spacing.${shown.error}`)}</p>
  {:else}
    <p>{t('tools.spacing.gap')}: <span class="value">{shown.gap} {unit}</span></p>
    <p>{t('tools.spacing.numberOfElements')}: <span class="value">{shown.count}</span></p>
    <p>{t('tools.spacing.centers')} ({unit})</p>
    <ul>
      {#each shown.centers as center, index (index)}
        <li class="value">{center}</li>
      {/each}
    </ul>
  {/if}
</div>

<button type="button" class="button danger" onclick={() => (entry = { ...blank })}>{t('tools.common.buttons.clear')}</button>

<style>
  .either {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: end;
    gap: 12px;
    margin-top: 12px;
  }

  .either > :global(*) {
    min-width: 0;
  }

  .either :global(input) {
    width: 100%;
  }

  strong {
    line-height: var(--control);
  }

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 20px;
    padding: 0;
    list-style: none;
  }
</style>
