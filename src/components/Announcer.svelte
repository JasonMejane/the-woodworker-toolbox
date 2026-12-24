<script>
  const PAUSE = 1000

  let { text } = $props()

  let announced = $state('')

  $effect(() => {
    const next = text
    const timer = setTimeout(() => (announced = next), PAUSE)
    return () => clearTimeout(timer)
  })
</script>

<!-- For screen readers only: speaks a result once the typing pauses. -->
<p role="status">{announced}</p>

<style>
  /* In the flow: positioned absolutely, it could make the page scroll. */
  p {
    height: 1px;
    margin: 0 0 -1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
