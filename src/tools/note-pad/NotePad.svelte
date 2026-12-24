<script>
  import ClearRestore from '../../components/ClearRestore.svelte'
  import { loadData, saveData, watchData } from '../../lib/storage.js'

  let { t } = $props()

  let note = $state(loadData('notepad', ''))

  $effect(() => saveData('notepad', note))
  $effect(() => watchData('notepad', () => (note = loadData('notepad', ''))))
</script>

<textarea aria-label={t('toolNames.note-pad')} placeholder={t('tools.notePad.placeholder')} bind:value={note}></textarea>
<ClearRestore bind:value={note} {t} />

<style>
  textarea {
    display: block;
    width: 100%;
    min-height: 60svh;
    margin-bottom: var(--space-m);
    padding: var(--space-m);
    resize: vertical;
  }
</style>
