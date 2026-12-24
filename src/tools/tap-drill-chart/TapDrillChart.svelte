<script>
  import { tapDrillChart } from './tapDrillChart.js'

  let { t, settings } = $props()

  let system = $derived(settings.unitSystem)
</script>

<div class="systems">
  {#each Object.keys(tapDrillChart) as name (name)}
    <button type="button" class="button" aria-pressed={system === name} onclick={() => (system = name)}>
      {t(`tools.units.${name}.name`)}
    </button>
  {/each}
</div>

<table class="results">
  <thead>
    <tr>
      <th scope="col">{t('tools.tapDrillChart.tapSize')}</th>
      <th scope="col">{t('tools.tapDrillChart.drillSize')}</th>
    </tr>
  </thead>
  <tbody>
    {#each tapDrillChart[system] as [tapSize, drillSize] (tapSize)}
      <tr>
        <th scope="row">{tapSize}</th>
        <td>{drillSize}</td>
      </tr>
    {/each}
  </tbody>
</table>

<style>
  .systems {
    display: flex;
    gap: 8px;
  }

  [aria-pressed='true'] {
    color: var(--bg);
    background: var(--accent);
  }

  table {
    width: 100%;
    border-collapse: collapse;
    text-align: left;
  }

  th,
  td {
    padding: 6px 12px;
  }

  tbody tr {
    border-top: 1px solid var(--border);
  }
</style>
