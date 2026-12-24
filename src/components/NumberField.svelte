<script>
  let { label, value = $bindable(), unit = undefined, placeholder = '0', disabled = false } = $props()

  const id = $props.id()
</script>

<div class="field">
  <label for={id}>{unit ? `${label} (${unit})` : label}</label>
  <input {id} type="number" step="any" inputmode="decimal" {placeholder} {disabled} bind:value />
</div>

<style>
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
</style>
