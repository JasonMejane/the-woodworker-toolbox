<script>
  let { label, children = undefined } = $props()

  let deferredPrompt = $state(null)
  let area

  $effect(() => {
    const onAvailable = (event) => {
      event.preventDefault()
      deferredPrompt = event
    }

    window.addEventListener('beforeinstallprompt', onAvailable)
    window.addEventListener('appinstalled', hideButton)
    return () => {
      window.removeEventListener('beforeinstallprompt', onAvailable)
      window.removeEventListener('appinstalled', hideButton)
    }
  })

  function hideButton() {
    // Otherwise the focus is lost with the button.
    if (area.contains(document.activeElement)) area.focus()
    deferredPrompt = null
  }

  async function install() {
    await deferredPrompt.prompt()
    hideButton()
  }
</script>

<div bind:this={area} tabindex="-1">
  {#if deferredPrompt}
    <button type="button" class="button" onclick={install}>{label}</button>
  {/if}
  {@render children?.()}
</div>

<style>
  .button {
    margin-bottom: var(--space-m);
  }
</style>
