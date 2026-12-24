<script>
  import { flushSync, onDestroy, onMount } from 'svelte'
  import BreakableName from './components/BreakableName.svelte'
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
  let heading
  let listScroll = 0

  const t = $derived(createTranslator(settings.lang))
  const tool = $derived(tools.find(({ key }) => key === view.toolKey))
  const title = $derived(t(findTitleKey()))
  const currentTab = $derived(tool ? 'tools' : view.name)

  $effect(() => saveSettings(settings))
  $effect(() => watchData('settings', () => (settings = loadSettings())))
  $effect(() => {
    document.documentElement.lang = settings.lang
  })

  onMount(() => {
    navigator.storage?.persist?.().catch(() => {})
  })

  function findTitleKey() {
    if (tool) return `toolNames.${tool.key}`
    return view.name === 'tools' ? 'app.title' : `tabs.${view.name}.button`
  }

  function showView() {
    if (view.name === 'tools') listScroll = main.scrollTop
    flushSync(() => (view = readView()))
    heading.focus({ preventScroll: true })
    main.scrollTop = view.name === 'tools' ? listScroll : 0
  }

  function selectTab(name) {
    if (tool && name === 'tools') return leaveTool()
    if (name === view.name) main.scrollTop = 0
    showTab(name)
  }
</script>

<svelte:window onhashchange={showView} />
<svelte:head><title>{title}</title></svelte:head>

<header>
  {#if tool}
    <button type="button" class="button back" aria-label={t('app.back')} onclick={leaveTool}>←</button>
  {/if}
  <h1 bind:this={heading} tabindex="-1"><BreakableName name={title} /></h1>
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
    <button
      type="button"
      data-label={t(`tabs.${name}.button`)}
      aria-current={currentTab === name ? 'page' : undefined}
      onclick={() => selectTab(name)}
    >
      {t(`tabs.${name}.button`)}
    </button>
  {/each}
</nav>

<style>
  :global(#app) {
    display: grid;
    grid-template: 'header' auto 'alert' auto 'main' minmax(0, 1fr) 'nav' auto / minmax(0, 1fr);
    height: 100dvh;
    /* The header and the content are centred on the same width. */
    --content-width: 1100px;
    --gutter: max(var(--space-l), (100% - var(--content-width)) / 2);
    /* Side notches. The header and the tabs clear the top and bottom ones. */
    padding-left: env(safe-area-inset-left);
    padding-right: env(safe-area-inset-right);
  }

  :global(#app:has(main > .narrow, main > :not([hidden]) > .narrow)) {
    --content-width: 35rem;
  }

  header,
  .alert {
    display: flex;
    align-items: center;
    gap: var(--space-m);
    background: var(--surface);
    border-bottom: 1px solid var(--line);
  }

  header {
    grid-area: header;
    min-height: calc(64px + env(safe-area-inset-top));
    padding: calc(var(--space-s) + env(safe-area-inset-top)) var(--gutter) var(--space-s);
  }

  h1 {
    min-width: 0;
    margin: 0;
    /* vw: a long word fits a narrow phone when the text is larger. */
    font-size: min(var(--size-h1), 9vw);
    line-height: 1.25;
  }

  .back {
    flex: none;
  }

  .alert {
    grid-area: alert;
    justify-content: space-between;
    padding: var(--space-s) var(--gutter);
    border-left: 4px solid var(--danger-text);
  }

  .alert p {
    min-width: 0;
    margin: 0;
  }

  .alert .button {
    flex: none;
  }

  main {
    grid-area: main;
    container-type: inline-size;
    padding: var(--space-l) var(--gutter);
    overflow-y: auto;
  }

  nav {
    display: flex;
    flex-wrap: wrap;
    grid-area: nav;
    padding-bottom: env(safe-area-inset-bottom);
    background: var(--surface);
    border-top: 1px solid var(--line);
  }

  nav button {
    flex: 1;
    /* Large text wraps the tabs onto a second line instead of cutting words. */
    min-width: max-content;
    min-height: 56px;
    padding: 0 var(--space-s);
    color: var(--text-muted);
    background: none;
    border: 0 solid transparent;
    border-top-width: 3px;
  }

  /* An invisible bold copy: the rail keeps its width when a tab turns bold. */
  nav button::after {
    display: block;
    height: 0;
    overflow: hidden;
    font-weight: 700;
    content: attr(data-label) / '';
    visibility: hidden;
  }

  nav button:focus-visible {
    outline-offset: -3px;
  }

  nav [aria-current] {
    font-weight: 700;
    color: var(--accent);
    background: var(--bg);
    border-color: var(--accent);
  }

  /* Left rail: desktop, and phones held sideways. The width keeps a portrait phone
     with its keyboard open on the bottom tabs. */
  @media (min-width: 1024px), (min-width: 481px) and (max-height: 480px) and (orientation: landscape) {
    :global(#app) {
      grid-template: 'nav header' auto 'nav alert' auto 'nav main' minmax(0, 1fr) / auto minmax(0, 1fr);
      padding-left: 0;
    }

    header {
      min-height: calc(56px + env(safe-area-inset-top));
    }

    main {
      padding-bottom: calc(var(--space-l) + env(safe-area-inset-bottom));
    }

    nav {
      flex-flow: column;
      min-width: 7rem;
      padding-top: env(safe-area-inset-top);
      padding-left: env(safe-area-inset-left);
      overflow-y: auto;
      border-top: 0;
      border-right: 1px solid var(--line);
    }

    nav button {
      flex: none;
      padding: 0 var(--space-m);
      text-align: left;
      border-width: 0 0 0 4px;
    }
  }

  /* Phones held sideways: height is scarce. Stays after the width rules. */
  @media (min-width: 481px) and (max-height: 480px) and (orientation: landscape) {
    header {
      min-height: 0;
      padding-top: calc(var(--space-xs) + env(safe-area-inset-top));
      padding-bottom: var(--space-xs);
    }

    h1 {
      font-size: var(--size-h2);
    }

    main {
      padding-top: var(--space-s);
    }
  }
</style>
