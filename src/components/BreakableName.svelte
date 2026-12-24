<script>
  let { name } = $props()
</script>

<!-- Browsers do not wrap "perçage/taraudage" by themselves. -->
{#each name.split('/') as part, index (index)}{#if index}/<wbr />{/if}{part}{/each}
