<script>
  import { onMount } from 'svelte'
  import { readTilt } from './readTilt.js'

  let { t } = $props()

  const orientation = /** @type {any} */ (window.DeviceOrientationEvent)
  let needsStart = $state(typeof orientation?.requestPermission === 'function')
  let reading = $state.raw(null)
  let problem = $state(null)
  let silenceTimer
  let isRemoved = false
  let screen

  function showProblem(key) {
    reading = null
    problem = key
  }

  function showReading({ beta }) {
    clearTimeout(silenceTimer)
    if (beta === null) return showProblem('notSupported')
    problem = null
    reading = readTilt(beta)
  }

  function listen() {
    window.addEventListener('deviceorientation', showReading)
    clearTimeout(silenceTimer)
    silenceTimer = setTimeout(() => showProblem('notSupported'), 1000)
  }

  async function requestAccess() {
    try {
      return (await orientation.requestPermission()) === 'granted'
    } catch {
      return false
    }
  }

  async function start() {
    const isGranted = await requestAccess()
    if (isRemoved) return
    if (!isGranted) return showProblem('denied')
    // The start button, which has the focus, is about to go.
    screen.focus()
    needsStart = false
    problem = null
    listen()
  }

  function stopListening() {
    isRemoved = true
    window.removeEventListener('deviceorientation', showReading)
    clearTimeout(silenceTimer)
  }

  onMount(() => {
    if (!orientation) return showProblem('notSupported')
    if (!needsStart) listen()
    return stopListening
  })
</script>

<div tabindex="-1" bind:this={screen}>
  {#if reading}
    <p class="results angle">
      {t('tools.leveler.angle')}
      <!-- One decimal and a sign set apart: the digits stay in place while the reading changes. -->
      <span class="value"><span class="sign">{reading.angle < 0 ? '-' : ''}</span>{Math.abs(reading.angle).toFixed(1)}°</span>
    </p>
  {/if}

  <div aria-live="polite">
    {#if problem}
      <p class="results problem message">{t(`tools.leveler.${problem}`)}</p>
    {:else if reading}
      <p class={['verdict', { level: reading.isLevel }]}>{t(reading.isLevel ? 'tools.leveler.level' : 'tools.leveler.notLevel')}</p>
    {/if}
  </div>

  {#if needsStart}
    <button type="button" class="button primary start" onclick={start}>{t('tools.leveler.start')}</button>
  {/if}
</div>

<style>
  .angle {
    display: flex;
    flex-direction: column;
    align-items: center;
    color: var(--text-muted);
  }

  /* cqi: large text must not push the digits out of the panel. */
  .value {
    position: relative;
    font-size: min(var(--size-angle), 25cqi);
    line-height: 1.2;
    color: var(--text);
  }

  .sign {
    position: absolute;
    right: 100%;
  }

  .verdict {
    margin: 0;
    padding: var(--space-xl) var(--space-m);
    font-size: min(1.75rem, 10cqi);
    font-weight: 700;
    text-align: center;
    color: var(--danger-text);
    background: var(--surface);
    border: 3px solid var(--danger-text);
    border-radius: var(--radius);
  }

  .verdict.level {
    color: var(--bg);
    background: var(--success);
    border-color: var(--success);
  }

  .problem {
    border-left-color: var(--danger-text);
  }

  .start {
    width: min(100%, 35rem);
    min-height: 64px;
    font-size: var(--size-h2);
  }
</style>
