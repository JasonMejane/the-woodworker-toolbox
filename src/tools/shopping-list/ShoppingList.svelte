<script>
  import CheckableList from '../../components/CheckableList.svelte'
  import ClearRestore from '../../components/ClearRestore.svelte'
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

<CheckableList bind:items {columns} doneLabel={t('tools.shopList.checked')} {t} />

<div class="results">
  <p>{t('tools.shopList.cost')}: <span class="value">{formatMoney(total, settings.currency)}</span></p>
  {#if settings.taxes.isActivated}
    <p>
      {t('tools.shopList.costWithTaxes')}: <span class="value">{formatMoney(applyTaxes(total, settings.taxes), settings.currency)}</span>
    </p>
  {/if}
</div>

<ClearRestore bind:value={items} {t} />
