<script>
  let { label } = $props()

  let deferredPrompt = $state(null)

  $effect(() => {
    const onAvailable = (event) => {
      event.preventDefault()
      deferredPrompt = event
    }
    const onInstalled = () => (deferredPrompt = null)

    window.addEventListener('beforeinstallprompt', onAvailable)
    window.addEventListener('appinstalled', onInstalled)
    return () => {
      window.removeEventListener('beforeinstallprompt', onAvailable)
      window.removeEventListener('appinstalled', onInstalled)
    }
  })

  async function install() {
    await deferredPrompt.prompt()
    deferredPrompt = null
  }
</script>

{#if deferredPrompt}
  <button type="button" class="button" onclick={install}>{label}</button>
{/if}
