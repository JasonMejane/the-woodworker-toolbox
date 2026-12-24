<script>
  import BreakableName from '../components/BreakableName.svelte'

  let { t, tools, onOpen } = $props()
</script>

<ul>
  {#each tools as { key } (key)}
    <li>
      <button type="button" class="button" onclick={() => onOpen(key)}>
        <img class="artwork" src="tools/{key}.svg" alt="" width="48" height="48" />
        <span><BreakableName name={t(`toolNames.${key}`)} /></span>
      </button>
    </li>
  {/each}
</ul>

<style>
  ul {
    display: grid;
    grid-template-columns: repeat(var(--columns, 1), minmax(0, 1fr));
    gap: var(--space-s);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  button {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-s);
    width: 100%;
    height: 100%;
    padding: var(--space-s);
    line-height: 1.3;
    color: var(--text);
    background: var(--surface);
    border-color: var(--border);
    hyphens: manual;
  }

  /* The width of <main>, in em: larger text gets fewer columns. */
  @container (min-width: 17em) {
    ul {
      --columns: 2;
    }
  }

  @container (min-width: 35em) {
    ul {
      --columns: 4;

      gap: var(--space-m);
    }

    button {
      padding: var(--space-l) var(--space-s);
    }
  }

  @container (min-width: 52em) {
    ul {
      --columns: 5;
    }
  }

  @media (hover: hover) {
    button:hover {
      border-color: var(--accent);
    }
  }

  button:active {
    background: var(--bg);
    border-color: var(--accent);
  }
</style>
