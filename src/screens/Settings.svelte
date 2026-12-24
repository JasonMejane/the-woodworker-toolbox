<script>
  import NumberField from '../components/NumberField.svelte'
  import { currencySymbol } from '../lib/money.js'
  import { CURRENCIES } from '../lib/settings.js'

  let { settings = $bindable(), t } = $props()

  const id = $props.id()
</script>

<div class="narrow">
  <section>
    <h2>{t('settings.general')}</h2>
    <div class="field">
      <label for="{id}-lang">{t('settings.lang')}</label>
      <select id="{id}-lang" bind:value={settings.lang}>
        <option value="en">English</option>
        <option value="fr">Français</option>
      </select>
    </div>

    <div class="field">
      <label for="{id}-unit">{t('settings.unit.title')}</label>
      <select id="{id}-unit" aria-describedby="{id}-note" bind:value={settings.unitSystem}>
        <option value="imperial">{t('settings.unit.imperial')}</option>
        <option value="metric">{t('settings.unit.metric')}</option>
      </select>
      <small id="{id}-note">{t('settings.unitNote')}</small>
    </div>
  </section>

  <section>
    <h2>{t('settings.prices')}</h2>
    <div class="field">
      <label for="{id}-currency">{t('settings.currency')}</label>
      <select id="{id}-currency" bind:value={settings.currency}>
        {#each CURRENCIES as code (code)}
          <option value={code}>{`${code} (${currencySymbol(code)})`}</option>
        {/each}
      </select>
    </div>

    <label class="check">
      <input type="checkbox" bind:checked={settings.taxes.isActivated} />
      {t('settings.taxes.apply')}
    </label>

    <NumberField label={t('settings.taxes.value')} disabled={!settings.taxes.isActivated} bind:value={settings.taxes.value} />
  </section>
</div>

<style>
  section {
    display: flex;
    flex-direction: column;
    gap: var(--space-l);
    margin-bottom: var(--space-l);
    padding: var(--space-l);
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: var(--radius);
  }

  h2 {
    margin: 0;
  }

  small {
    font-size: var(--size-small);
    color: var(--text-muted);
  }

  .check {
    display: flex;
    align-items: center;
    gap: var(--space-m);
    min-height: 48px;
    cursor: pointer;
  }

  input[type='checkbox'] {
    flex: none;
    width: 24px;
    min-height: 24px;
    margin: 0;
    accent-color: var(--accent);
    cursor: pointer;
  }
</style>
