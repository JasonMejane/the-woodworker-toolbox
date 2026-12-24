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

{#if needsStart}
  <button type="button" class="button" onclick={start}>{t('tools.leveler.start')}</button>
{/if}

{#if reading}
  <p class="results">{t('tools.leveler.angle')} <span class="value">{reading.angle}°</span></p>
{/if}

<div aria-live="polite">
  {#if problem}
    <p class="message">{t(`tools.leveler.${problem}`)}</p>
  {:else if reading}
    <p class={['verdict', { level: reading.isLevel }]}>{t(reading.isLevel ? 'tools.leveler.level' : 'tools.leveler.notLevel')}</p>
  {/if}
</div>

<style>
  p {
    text-align: center;
  }

  .verdict {
    font-size: 1.5em;
    font-weight: 700;
    color: var(--danger-text);
  }

  .verdict.level {
    color: var(--success);
  }
</style>
