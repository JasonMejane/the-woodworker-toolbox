<script>
  import CheckableList from '../../components/CheckableList.svelte'
  import ClearRestore from '../../components/ClearRestore.svelte'
  import { loadData, saveData, watchData } from '../../lib/storage.js'

  let { t } = $props()

  const columns = $derived([
    { key: 'length', label: t('tools.cutList.length'), type: 'text' },
    { key: 'width', label: t('tools.cutList.width'), type: 'text' },
    { key: 'qty', label: t('tools.cutList.qty'), type: 'number' },
  ])

  let items = $state(loadData('cutlist', []))

  $effect(() => saveData('cutlist', items))
  $effect(() => watchData('cutlist', () => (items = loadData('cutlist', []))))
</script>

<CheckableList bind:items {columns} doneLabel={t('tools.cutList.done')} {t} />
<ClearRestore bind:value={items} {t} />
