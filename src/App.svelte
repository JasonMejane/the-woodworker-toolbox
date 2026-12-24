<script>
  import { onDestroy, onMount } from 'svelte'
  import { createTranslator } from './lib/i18n.js'
  import { leaveTool, openTool, parseView, showTab } from './lib/navigation.js'
  import { loadSettings, saveSettings } from './lib/settings.js'
  import { watchData } from './lib/storage.js'
  import About from './screens/About.svelte'
  import Settings from './screens/Settings.svelte'
  import ToolList from './screens/ToolList.svelte'
  import { tools } from './tools/index.js'

  const TABS = ['tools', 'settings', 'about']
  const toolKeys = tools.map((tool) => tool.key)
  const readView = () => parseView(location.hash, toolKeys)

  let saveFailed = $state(false)
  const reportFailedSave = () => (saveFailed = true)
  // Added before anything is loaded: loading can already try to save.
  window.addEventListener('twwt-save-failed', reportFailedSave)
  onDestroy(() => window.removeEventListener('twwt-save-failed', reportFailedSave))

  let settings = $state(loadSettings())
  let view = $state.raw(readView())
  let main

  const t = $derived(createTranslator(settings.lang))
  const tool = $derived(tools.find(({ key }) => key === view.toolKey))
  const title = $derived(t(tool ? `toolNames.${tool.key}` : 'app.title'))
  const currentTab = $derived(tool ? 'tools' : view.name)

  $effect(() => saveSettings(settings))
  $effect(() => watchData('settings', () => (settings = loadSettings())))
  $effect(() => {
    document.documentElement.lang = settings.lang
  })

  onMount(() => {
    navigator.storage?.persist?.().catch(() => {})
  })

  function showView() {
    view = readView()
    main.scrollTop = 0
  }

  function selectTab(name) {
    if (tool && name === 'tools') return leaveTool()
    showTab(name)
  }
</script>

<svelte:window onhashchange={showView} />
<svelte:head><title>{title}</title></svelte:head>

<header>
  {#if tool}
    <button type="button" class="button back" aria-label={t('app.back')} onclick={leaveTool}>←</button>
  {/if}
  <h1>{title}</h1>
</header>

{#if saveFailed}
  <div class="alert" role="alert">
    <p class="message">{t('app.saveFailed')}</p>
    <button type="button" class="button" onclick={() => (saveFailed = false)}>{t('app.close')}</button>
  </div>
{/if}

<main bind:this={main}>
  {#if tool}
    <tool.component {t} {settings} />
  {:else if view.name === 'settings'}
    <Settings bind:settings {t} />
  {:else if view.name === 'tools'}
    <ToolList {t} {tools} onOpen={openTool} />
  {/if}
  <!-- Always mounted: the browser offers installation once, often before About is opened. -->
  <div hidden={view.name !== 'about'}>
    <About {t} />
  </div>
</main>

<nav>
  {#each TABS as name (name)}
    <button type="button" aria-current={currentTab === name ? 'page' : undefined} onclick={() => selectTab(name)}>
      {t(`tabs.${name}.button`)}
    </button>
  {/each}
</nav>

<style>
  header,
  nav,
  .alert {
    display: flex;
    align-items: center;
    background: var(--surface);
  }

  header {
    gap: 12px;
    padding: calc(8px + env(safe-area-inset-top)) 12px 8px;
  }

  h1 {
    min-width: 0;
    margin: 0;
    font-size: 1.2em;
    line-height: 1.3;
  }

  .back {
    flex: none;
  }

  .alert {
    gap: 12px;
    justify-content: space-between;
    padding: 0 12px;
    border-top: 1px solid var(--danger-text);
  }

  main {
    flex: 1;
    min-height: 0;
    padding: 12px;
    overflow-y: auto;
  }

  .alert .button {
    flex: none;
  }

  .alert p {
    min-width: 0;
  }

  nav {
    padding-bottom: env(safe-area-inset-bottom);
  }

  nav button {
    flex: 1;
    min-height: 52px;
    color: var(--text-muted);
    background: none;
    border: 0;
    border-top: 3px solid transparent;
  }

  nav [aria-current] {
    font-weight: 700;
    color: var(--accent);
    border-top-color: var(--accent);
  }
</style>
