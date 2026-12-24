<script>
  import InstallButton from '../components/InstallButton.svelte'

  let { t } = $props()

  const subject = encodeURIComponent('Contact from The WoodWorker Toolbox App')
</script>

<div class="narrow">
  <ul>
    <li><a class="row" href="mailto:woodworker.toolbox@gmail.com?subject={subject}">{t('about.contact')}</a></li>
  </ul>

  <!-- New tabs, here and below: an installed app on iOS has no back button. -->
  <section>
    <p>{t('about.donate')}</p>
    <a class="button" href="https://www.buymeacoffee.com/AOYQVGl" target="_blank" rel="noopener">{t('about.bmc')}</a>
  </section>

  <section>
    <InstallButton label={t('about.install')}>
      <p class="hint">{t('about.iosHint')}</p>
    </InstallButton>
  </section>

  <ul>
    <li><a class="row" href="privacy-notice.txt" target="_blank" rel="noopener">{t('about.privacy')}</a></li>
    <li>
      <a class="row" href="https://github.com/JasonMejane/the-woodworker-toolbox" target="_blank" rel="noopener">{t('about.source')}</a>
    </li>
    <li><a class="row" href="third-party-licenses.txt" target="_blank" rel="noopener">{t('about.licenses')}</a></li>
    <li class="row">{t('about.version')} {__APP_VERSION__}</li>
  </ul>
</div>

<style>
  section,
  ul {
    /* Same height with a mouse: these are rows, not a toolbar. */
    --control: 48px;

    margin: 0 0 var(--space-l);
    padding: 0;
    list-style: none;
    background: var(--surface);
    border: 1px solid var(--line);
    border-radius: var(--radius);
  }

  section {
    padding: var(--space-l);
  }

  li + li {
    border-top: 1px solid var(--line);
  }

  .row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-m);
    min-height: var(--control);
    padding: var(--space-s) var(--space-l);
  }

  a.row {
    font-weight: 700;
    text-decoration: none;
    border-radius: var(--radius);
  }

  a.row::after {
    /* The empty text after the slash keeps the arrow out of the link name. */
    content: '›' / '';
    font-size: var(--size-h2);
    line-height: 1;
  }

  a.row:focus-visible {
    outline-offset: -3px;
  }

  a.row:active {
    background: var(--bg);
  }

  @media (hover: hover) {
    a.row:hover {
      text-decoration: underline;
    }
  }

  li.row,
  .hint {
    color: var(--text-muted);
  }

  .hint {
    margin: 0;
  }
</style>
