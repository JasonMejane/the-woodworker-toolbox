<script>
  import InstallButton from '../components/InstallButton.svelte'

  let { t } = $props()

  const subject = encodeURIComponent('Contact from The WoodWorker Toolbox App')
</script>

<p><a class="button" href="mailto:woodworker.toolbox@gmail.com?subject={subject}">{t('about.contact')}</a></p>
<p>{t('about.donate')}</p>
<p><a class="button" href="https://www.buymeacoffee.com/AOYQVGl" target="_blank" rel="noopener">{t('about.bmc')}</a></p>
<InstallButton label={t('about.install')} />
<p>{t('about.iosHint')}</p>
<p>{t('about.version')} {__APP_VERSION__}</p>
<!-- New tabs: an installed app on iOS has no back button. -->
<p><a href="third-party-licenses.txt" target="_blank" rel="noopener">{t('about.licenses')}</a></p>
<p><a href="privacy-notice.txt" target="_blank" rel="noopener">{t('about.privacy')}</a></p>
<p><a href="https://github.com/JasonMejane/the-woodworker-toolbox" target="_blank" rel="noopener">{t('about.source')}</a></p>

<style>
  a {
    color: var(--accent);
  }

  a.button {
    display: inline-flex;
    align-items: center;
    text-decoration: none;
  }
</style>
