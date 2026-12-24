<script>
  import NumberField from '../../components/NumberField.svelte'
  import { currencySymbol, formatMoney } from '../../lib/money.js'
  import { parseNumber } from '../../lib/numbers.js'
  import { applyTaxes } from '../../lib/settings.js'
  import { loadData, saveData, watchData } from '../../lib/storage.js'
  import { computeBoardFeet, computeCost } from './boardFoot.js'
  import { findSpecies, saveSpecies } from './species.js'
  import Tally from './Tally.svelte'

  const THICKNESSES = [
    [0.5, '2/4'],
    [0.75, '3/4'],
    [1, '4/4'],
    [1.25, '5/4'],
    [1.5, '6/4'],
    [2, '8/4'],
    [2.5, '10/4'],
    [3, '12/4'],
    [3.5, '14/4'],
    [4, '16/4'],
  ]

  let { t, settings } = $props()

  const id = $props.id()

  let speciesName = $state('')
  let price = $state(null)
  let length = $state(null)
  let lengthUnit = $state('ft')
  let width = $state(null)
  let thickness = $state(1)
  let species = $state.raw(loadData('species', []))
  let tally = $state.raw(loadData('boardFootTally', []))
  // A new object each time, so that the same message is announced again.
  let status = $state.raw({ text: '' })

  const boardFeet = $derived(computeBoardFeet({ thickness, width: parseNumber(width), length: parseNumber(length), lengthUnit }))
  const cost = $derived(computeCost(boardFeet, parseNumber(price)))

  $effect(() => saveData('species', species))
  $effect(() => saveData('boardFootTally', tally))
  $effect(() => watchData('species', () => (species = loadData('species', []))))
  $effect(() => watchData('boardFootTally', () => (tally = loadData('boardFootTally', []))))

  function selectSpecies(name) {
    speciesName = name
    const saved = findSpecies(species, name)
    if (saved) price = saved.price
  }

  function storeSpecies() {
    species = saveSpecies(species, { name: speciesName, price: parseNumber(price) })
    status = { text: t('tools.common.status.saved') }
  }

  function addToTally() {
    tally = [...tally, { bF: boardFeet, price: parseNumber(price), species: speciesName.trim() || null }]
    status = { text: t('tools.common.status.added') }
  }
</script>

{#snippet result(label, text)}
  <p>{label}: <output class="value" aria-label={label}>{text}</output></p>
{/snippet}

<div class="panes">
  <div class="results">
    {@render result(t('tools.boardFoot.boardFeet'), boardFeet)}
    {@render result(t('tools.boardFoot.cost'), formatMoney(cost, settings.currency))}
    {#if settings.taxes.isActivated}
      {@render result(t('tools.boardFoot.costWithTaxes'), formatMoney(applyTaxes(cost, settings.taxes), settings.currency))}
    {/if}
  </div>
  <div>
    <div class="fields" oninput={() => (status = { text: '' })}>
      <div class="field">
        <label for="{id}-species">{t('tools.boardFoot.species')}</label>
        <input
          id="{id}-species"
          type="text"
          list="{id}-saved"
          placeholder={t('tools.boardFoot.speciesPlaceholder')}
          bind:value={() => speciesName, selectSpecies}
        />
        <datalist id="{id}-saved">
          {#each species as entry (entry)}
            <option value={entry.name}></option>
          {/each}
        </datalist>
      </div>
      <NumberField label="{currencySymbol(settings.currency)} / {t('tools.boardFoot.boardFoot')}" bind:value={price} />
      <NumberField label={t('tools.boardFoot.length')} bind:value={length} />
      <div class="field">
        <label for="{id}-unit">{t('tools.boardFoot.lengthUnit')}</label>
        <select id="{id}-unit" bind:value={lengthUnit}>
          <option value="ft">{t('tools.boardFoot.feet')}</option>
          <option value="in">{t('tools.boardFoot.inch')}</option>
        </select>
      </div>
      <NumberField label={t('tools.boardFoot.width')} unit={t('tools.boardFoot.inch')} bind:value={width} />
      <div class="field">
        <label for="{id}-thickness">{t('tools.boardFoot.thickness')} ({t('tools.boardFoot.inch')})</label>
        <select id="{id}-thickness" bind:value={thickness}>
          {#each THICKNESSES as [inches, quarters] (inches)}
            <option value={inches}>{quarters}</option>
          {/each}
        </select>
      </div>
    </div>
    <div class="actions">
      <button type="button" class="button primary" onclick={addToTally}>{t('tools.boardFoot.tally.add')}</button>
      <button type="button" class="button" disabled={!speciesName.trim()} onclick={storeSpecies}>{t('tools.boardFoot.saveSpecies')}</button>
    </div>
    <p class="notice" role="status">
      {#key status}<span>{status.text}</span>{/key}
    </p>
  </div>
</div>

<Tally bind:tally {t} {settings} />

<style>
  /* Breaks only an amount too long for the screen, with very large text. */
  .value {
    overflow-wrap: anywhere;
  }

  .actions {
    margin-bottom: 0;
  }

  .actions .button {
    flex: 1 1 auto;
  }
</style>
