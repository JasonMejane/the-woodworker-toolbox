<script>
  import { flushSync } from 'svelte'
  import ClearRestore from '../../components/ClearRestore.svelte'
  import UndoDelete from '../../components/UndoDelete.svelte'
  import { formatMoney } from '../../lib/money.js'
  import { applyTaxes } from '../../lib/settings.js'
  import { computeCost, computeTallyTotal } from './boardFoot.js'

  let { tally = $bindable(), t, settings } = $props()

  let section
  let undo

  const total = $derived(computeTallyTotal(tally))
  const title = $derived(t('tools.boardFoot.tally.title'))
  const money = (amount) => formatMoney(amount, settings.currency)

  function replaceTally(newTally) {
    tally = newTally
    undo.forget()
  }

  function removeEntry(entry) {
    flushSync(() => undo.remove(entry))
    section.querySelector('.restore').focus()
  }

  function focusEntry(entry) {
    section.querySelectorAll('.remove button')[tally.indexOf(entry)].focus()
  }
</script>

<section bind:this={section}>
  <div class="heading">
    <h2>{title}</h2>
    <ClearRestore
      bind:value={() => tally, replaceTally}
      {t}
      clearLabel={t('tools.boardFoot.tally.clear')}
      restoreLabel={t('tools.boardFoot.tally.restore')}
    />
  </div>

  {#if tally.length}
    <div class="results">
      <p>{title}: <output class="value" aria-label={title}>{money(total)}</output></p>
      {#if settings.taxes.isActivated}
        <p>
          {t('tools.boardFoot.costWithTaxes')}:
          <output class="value" aria-label="{title} {t('tools.boardFoot.costWithTaxes')}">
            {money(applyTaxes(total, settings.taxes))}
          </output>
        </p>
      {/if}
    </div>
    <!-- Explicit roles: on a phone the rows are not displayed as a table, and some browsers then drop its meaning. -->
    <!-- svelte-ignore a11y_no_redundant_roles -->
    <table role="table">
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader">{t('tools.boardFoot.species')}</th>
          <th role="columnheader">{t('tools.boardFoot.price')}</th>
          <th role="columnheader">{t('tools.boardFoot.boardFeet')}</th>
          <th role="columnheader">{t('tools.boardFoot.cost')}</th>
          <td role="cell"></td>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {#each tally as entry (entry)}
          <tr role="row">
            <td role="cell" class="species">{entry.species || t('tools.boardFoot.tally.unspecified')}</td>
            <td role="cell" class="price">{money(entry.price)} / {t('tools.boardFoot.bft')}</td>
            <td role="cell" class="feet">{entry.bF} {t('tools.boardFoot.bft')}</td>
            <td role="cell" class="cost">{money(computeCost(entry.bF, entry.price))}</td>
            <td role="cell" class="remove">
              <button type="button" class="button danger" aria-label={t('tools.common.list.remove')} onclick={() => removeEntry(entry)}>
                ✕
              </button>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  {/if}

  <UndoDelete bind:this={undo} bind:items={tally} onRestored={focusEntry} {t} />
</section>

<style>
  /* Holds the hidden table header, which would otherwise make the whole page scroll. */
  section {
    position: relative;
  }

  .heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-s);
    margin: var(--space-l) 0 var(--space-s);
  }

  h2 {
    margin: 0;
  }

  .results {
    margin-bottom: var(--space-s);
  }

  /* Breaks only an amount too long for the screen, with very large text. */
  .value {
    overflow-wrap: anywhere;
  }

  table,
  tbody {
    display: block;
  }

  /* Hidden from view only: in stacked rows, each amount shows its own unit. */
  thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  tbody tr {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-xs) var(--space-s);
    padding: var(--space-s) 0;
    border-bottom: 1px solid var(--line);
  }

  th,
  td {
    padding: 0;
    text-align: left;
    font-variant-numeric: tabular-nums;
  }

  .species {
    /* Leaves room for the delete button only, which puts the amounts on the next line. */
    flex: 1 1 calc(100% - var(--control) - var(--space-s));
    min-width: 0;
    max-width: calc(100% - var(--control) - var(--space-s));
    font-weight: 700;
  }

  .remove {
    order: 1;
  }

  .price,
  .feet,
  .cost {
    order: 2;
  }

  .price,
  .feet {
    color: var(--text-muted);
  }

  .feet::before {
    content: '× ';
  }

  .cost {
    margin-left: auto;
    font-weight: 700;
  }

  .remove .button {
    padding: 0;
  }

  /* em: with a larger text size, the total would cover the rows. */
  @media (min-height: 26em) {
    .results {
      position: sticky;
      /* Cancels the padding of <main>, like the results of .panes. */
      top: calc(-1 * var(--space-l));
      z-index: 1;
    }
  }

  @container (min-width: 32em) {
    table {
      display: table;
      width: 100%;
      table-layout: fixed;
      border-collapse: collapse;
    }

    thead {
      position: static;
      display: table-header-group;
      clip-path: none;
    }

    tbody {
      display: table-row-group;
    }

    tbody tr {
      display: table-row;
    }

    th,
    td {
      width: 19%;
      padding: var(--space-xs) var(--space-s);
      text-align: right;
    }

    th {
      font-size: var(--size-small);
      color: var(--text-muted);
    }

    th:first-child,
    .species {
      width: auto;
      max-width: none;
      padding-left: 0;
      text-align: left;
    }

    td:last-child {
      width: calc(var(--control) + var(--space-s));
      padding-right: 0;
    }

    tbody tr {
      border-bottom: 1px solid var(--line);
    }

    .feet::before {
      content: none;
    }
  }
</style>
