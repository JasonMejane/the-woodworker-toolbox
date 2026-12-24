<script>
  import ClearRestore from '../../components/ClearRestore.svelte'
  import { formatMoney } from '../../lib/money.js'
  import { applyTaxes } from '../../lib/settings.js'
  import { computeCost, computeTallyTotal } from './boardFoot.js'

  let { tally = $bindable(), t, settings } = $props()

  const total = $derived(computeTallyTotal(tally))
  const title = $derived(t('tools.boardFoot.tally.title'))
  const money = (amount) => formatMoney(amount, settings.currency)

  function removeEntry(removed) {
    tally = tally.filter((entry) => entry !== removed)
  }
</script>

<ClearRestore bind:value={tally} {t} clearLabel={t('tools.boardFoot.tally.clear')} restoreLabel={t('tools.boardFoot.tally.restore')} />

{#if tally.length}
  <h2>{title}</h2>
  <p>
    {title}: <output class="value" aria-label={title}>{money(total)}</output>
    {#if settings.taxes.isActivated}
      ({t('tools.boardFoot.costWithTaxes')}:
      <output class="value" aria-label="{title} {t('tools.boardFoot.costWithTaxes')}">{money(applyTaxes(total, settings.taxes))}</output>)
    {/if}
  </p>
  <div class="scroll">
    <table>
      <thead>
        <tr>
          <th>{t('tools.boardFoot.species')}</th>
          <th>{t('tools.boardFoot.price')}</th>
          <th>{t('tools.boardFoot.boardFeet')}</th>
          <th>{t('tools.boardFoot.cost')}</th>
          <td></td>
        </tr>
      </thead>
      <tbody>
        {#each tally as entry (entry)}
          <tr>
            <td>{entry.species || t('tools.boardFoot.tally.unspecified')}</td>
            <td>{money(entry.price)} / {t('tools.boardFoot.bft')}</td>
            <td>{entry.bF}</td>
            <td>{money(computeCost(entry.bF, entry.price))}</td>
            <td>
              <button type="button" class="button danger" aria-label={t('tools.common.list.remove')} onclick={() => removeEntry(entry)}>
                ✕
              </button>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/if}

<style>
  /* Only very large amounts need this on a phone. */
  .scroll {
    overflow-x: auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    text-align: center;
  }

  th,
  td {
    padding: 4px;
  }

  td:first-child {
    min-width: 4em;
    overflow-wrap: anywhere;
  }

  @media (max-width: 479px) {
    table {
      font-size: 0.8em;
    }

    th,
    td {
      padding: 4px 2px;
    }

    td .button {
      min-width: 32px;
      padding: 0;
    }
  }
</style>
