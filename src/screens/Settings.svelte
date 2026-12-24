<script>
  import NumberField from '../components/NumberField.svelte'
  import { currencySymbol } from '../lib/money.js'
  import { CURRENCIES } from '../lib/settings.js'

  let { settings = $bindable(), t } = $props()

  const id = $props.id()
</script>

<div class="form">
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
</div>

<style>
  .form,
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .form {
    gap: 16px;
  }

  small {
    color: var(--text-muted);
  }

  .check {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--control);
  }

  input[type='checkbox'] {
    width: 20px;
    min-height: 20px;
    margin: 0;
    accent-color: var(--accent);
  }
</style>
