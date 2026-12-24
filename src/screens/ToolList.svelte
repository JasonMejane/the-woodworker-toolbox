<script>
  let { t, tools, onOpen } = $props()
</script>

<ul>
  {#each tools as { key } (key)}
    <li>
      <button type="button" class="button" onclick={() => onOpen(key)}>
        <img class="artwork" src="tools/{key}.svg" alt="" width="48" height="48" />
        {t(`toolNames.${key}`)}
      </button>
    </li>
  {/each}
</ul>

<style>
  ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(10em, calc(50% - 6px)), 1fr));
    gap: 12px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  button {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    width: 100%;
    height: 100%;
    padding: 12px 4px;
    color: var(--text);
    background: var(--surface);
    border-color: var(--border);
    overflow-wrap: anywhere;
  }
</style>
