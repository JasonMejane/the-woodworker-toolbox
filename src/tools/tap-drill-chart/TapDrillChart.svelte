<script>
  import BreakableName from '../../components/BreakableName.svelte'
  import { tapDrillChart } from './tapDrillChart.js'

  let { t, settings } = $props()

  let system = $derived(settings.unitSystem)
</script>

<div class="narrow">
  <div class="actions">
    {#each Object.keys(tapDrillChart) as name (name)}
      <button type="button" class={['button', { primary: system === name }]} aria-pressed={system === name} onclick={() => (system = name)}>
        {t(`tools.units.${name}.name`)}
      </button>
    {/each}
  </div>

  <table>
    <thead>
      <tr>
        <th scope="col"><BreakableName name={t('tools.tapDrillChart.tapSize')} /></th>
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
</div>

<style>
  .button {
    flex: 1;
    /* Large text puts the buttons on two lines instead of cutting words. */
    min-width: max-content;
  }

  /* The empty text after the slash keeps the mark out of the button's name. */
  [aria-pressed='true']::before {
    content: '✓ ' / '';
  }

  table {
    width: 100%;
    table-layout: fixed;
    border-spacing: 0;
    font-variant-numeric: tabular-nums;
    text-align: left;
  }

  th,
  td {
    padding: var(--space-s) var(--space-m);
    border-bottom: 1px solid var(--line);
  }

  thead th {
    position: sticky;
    /* Cancels the padding of <main>. */
    top: calc(-1 * var(--space-l));
    vertical-align: bottom;
    background: var(--surface);
    border-bottom: 2px solid var(--accent);
  }

  tbody th {
    font-weight: 400;
  }

  td {
    font-weight: 700;
    color: var(--accent);
  }

  /* <main> has less padding on phones held sideways. */
  @media (min-width: 481px) and (max-height: 480px) and (orientation: landscape) {
    thead th {
      top: calc(-1 * var(--space-s));
    }
  }
</style>
