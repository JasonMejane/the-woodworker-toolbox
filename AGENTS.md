# The WoodWorker Toolbox

Offline, installable web app with ten woodworking tools, rebuilt from a dead Android app.
Static Svelte 5 (runes) + Vite, plain JS with JSDoc, plain CSS, localStorage. No runtime dependency, server, router library or store.

## Commands

- `npm ci`, `npm run dev`, `npm run preview`
- Before handing off: `npm run coverage`, `npm run lint`, `npm run check`, `npm run format:check`
- One test file: `npm test -- src/tools/spacing`
- PWA, asset or navigation changes: `npm run build && npm run check:offline` (once: `npx playwright install chromium`)

## Where things go

- `src/tools/<key>/`: one folder per tool. Maths and parsing in plain `.js` with tests; the component only holds inputs and shows results.
- `src/lib/`: shared logic. `src/components/`: UI used by two or more places. `src/screens/`: the non-tool screens.
- Adding a tool: folder, entry in `src/tools/index.js`, icon `public/tools/<key>.svg`, `toolNames.<key>` in both `src/i18n/en.json` and `fr.json`, and the tool count in `scripts/check-offline.mjs` and `README.md`.

## Conventions

- Colours, shared CSS classes, breakpoints and accessibility rules: [docs/design.md](docs/design.md). Use its classes before writing component CSS.
- Every tool component gets the same props, `t` and `settings`.
- Saved data goes through `src/lib/storage.js`, which adds the `twwt-` prefix and reports failed saves. A screen that saves data also reloads it with `watchData`, so two open windows do not erase each other's data.
- Formulas, defaults and rounding order are the Android app's, except where the decision record lists a correction.
- The unit system changes labels only.
- A new runtime library or third-party asset needs its licence in `public/third-party-licenses.txt`.
- Documents change in the same change as the code they describe. Decision records: `docs/adr/`, named `0001-short-title.md`, headings Context, Decision, Alternatives, Consequences.

## Traps

- Android results are **not** the reference where [the decision record](docs/adr/0001-static-pwa-with-corrected-results.md) says otherwise. Read it before "fixing" a calculation.
- Offline files come from `workbox.globPatterns` in `vite.config.js`. An image or font with an extension missing there works online and breaks offline.
- Relative URLs only (`tools/x.svg`, never `/tools/x.svg`): the build must run under a sub-path.
- A changed shape of saved data needs a new storage key: `loadData` checks only the top-level type.
