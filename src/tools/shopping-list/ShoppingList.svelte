<script>
  import CheckableList from '../../components/CheckableList.svelte'
  import { formatMoney } from '../../lib/money.js'
  import { applyTaxes } from '../../lib/settings.js'
  import { loadData, saveData, watchData } from '../../lib/storage.js'
  import { computeTotal } from './computeTotal.js'

  let { t, settings } = $props()

  const columns = $derived([
    { key: 'name', label: t('tools.shopList.itemName'), type: 'text' },
    { key: 'price', label: t('tools.shopList.price'), type: 'number' },
    { key: 'qty', label: t('tools.shopList.qty'), type: 'number' },
  ])

  let items = $state(loadData('shoplist', []))
  const total = $derived(computeTotal(items))

  $effect(() => saveData('shoplist', items))
  $effect(() => watchData('shoplist', () => (items = loadData('shoplist', []))))
</script>

<div class="results total">
  <p>{t('tools.shopList.cost')}{t('tools.common.colon')} <span class="value">{formatMoney(total, settings.currency)}</span></p>
  {#if settings.taxes.isActivated}
    <p>
      {t('tools.shopList.costWithTaxes')}{t('tools.common.colon')}
      <span class="value">{formatMoney(applyTaxes(total, settings.taxes), settings.currency)}</span>
    </p>
  {/if}
</div>

<CheckableList bind:items {columns} doneLabel={t('tools.shopList.checked')} {t} />

<style>
  .total {
    display: flex;
    flex-wrap: wrap;
    gap: 0 var(--space-xl);
    margin-bottom: var(--space-s);
  }

  .total p {
    flex: 1 1 auto;
  }

  /* em: on a short screen or with a larger text size, the panel would hide the rows. */
  @media (min-height: 26em) and (min-width: 20em) {
    .total {
      position: sticky;
      /* Cancels the smallest top padding of <main>; the shadow masks the rest of it. */
      top: calc(-1 * var(--space-s));
      z-index: 1;
      max-height: 50svh;
      overflow-y: auto;
      box-shadow: 0 calc(-1 * var(--space-l)) var(--bg);
    }

    /* Keeps a field reached with Tab clear of the sticky panel. */
    :global(main):has(> .total) {
      scroll-padding-top: 8rem;
    }
  }
</style>
