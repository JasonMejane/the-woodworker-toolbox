<script>
  import Announcer from '../../components/Announcer.svelte'
  import NumberField from '../../components/NumberField.svelte'
  import { parseNumber } from '../../lib/numbers.js'
  import { convertInches, convertMillimeters } from './convert.js'
  import { parseFeetInches } from './feetInches.js'

  let { t } = $props()

  const blank = { text: '', millimeters: null, typedMillimeters: false }
  let entry = $state.raw(blank)
  const textId = $props.id()

  const result = $derived(
    entry.typedMillimeters ? convertMillimeters(parseNumber(entry.millimeters)) : convertInches(parseFeetInches(entry.text)),
  )

  const millimetersText = $derived(`${result.millimeters} ${t('tools.units.metric.base')}`)
  const isEmpty = $derived(entry.typedMillimeters ? entry.millimeters === null : entry.text === '')
  const mainResult = $derived(
    entry.typedMillimeters ? `${label('ftIn')} ${result.feetInches}` : `${label('millimeters')} ${millimetersText}`,
  )

  function label(key) {
    return t(`tools.converter.${key}`) + t('tools.common.colon')
  }

  function typeText(event) {
    entry = { ...entry, text: event.currentTarget.value, typedMillimeters: false }
  }

  function typeMillimeters(millimeters) {
    entry = { ...entry, millimeters, typedMillimeters: true }
  }
</script>

<div class="panes">
  <div class="results">
    <p>
      {label('millimeters')}
      <span class={['value', { main: !entry.typedMillimeters }]}>{millimetersText}</span>
    </p>
    <p>
      {label('ftIn')} <span class={['value', { main: entry.typedMillimeters }]}>{result.feetInches}</span>
    </p>
    <p>{label('inchesDec')} <span class="value">{result.inches} {t('tools.units.imperial.base')}</span></p>
  </div>

  <div>
    <p>{t('tools.converter.desc')}</p>
    <div class="fields">
      <div class="field">
        <label for={textId}>{t('tools.converter.ftInInput')}</label>
        <input id={textId} type="text" autocomplete="off" placeholder="Ex: 5' 7&quot; 1/8" value={entry.text} oninput={typeText} />
      </div>
      <NumberField
        label={t('tools.converter.millimeters')}
        unit={t('tools.units.metric.base')}
        placeholder="Ex: 104"
        bind:value={() => entry.millimeters, typeMillimeters}
      />
    </div>
    <div class="actions">
      <button type="button" class="button danger" onclick={() => (entry = blank)}>{t('tools.common.buttons.clear')}</button>
    </div>
  </div>
</div>
<Announcer text={isEmpty ? '' : mainResult} />

<style>
  .value:not(.main) {
    font-size: var(--size-h2);
  }
</style>
