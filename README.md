# The WoodWorker Toolbox

Calculators, references and lists for the woodworking shop, as a web app you can install on a phone. It works offline, in English and French, and keeps your data on your device. It replaces an Android app that can no longer be updated.

**[Privacy notice](public/privacy-notice.txt)**

## Tools

| Tool                  | What it does                                                          |
| --------------------- | --------------------------------------------------------------------- |
| Board Foot Calculator | Board feet and cost, saved prices per species, running tally          |
| Calculator            | Scientific calculator (degrees), with the last 15 calculations        |
| Converter             | Feet and inches, decimal inches and millimetres, to the nearest 1/64" |
| Cut list              | Parts to cut, checked off when done                                   |
| Leveler               | Front-to-back angle from the phone's tilt sensor                      |
| Note pad              | One saved note                                                        |
| Shopping list         | Items, prices, quantities and total cost                              |
| Spacing Calculator    | Gap and centres for evenly spaced elements                            |
| Tap Drill Chart       | Drill bit for each imperial and metric tap                            |
| Triangle Calculator   | Sides and angles of a right triangle                                  |

Settings: language, unit labels (saved values are not converted), currency and taxes.

## Install on a phone

Open the app's https address, then:

- Android (Chrome): **About** > **Install the app**, or the browser menu's install entry.
- iPhone or iPad (Safari): **Share** > **Add to Home Screen**.

Your lists and settings live in the browser. Clearing the site's data erases them, and there is no backup file.

## Commands

Needs Node 24 or later.

| Command                                   | Does                                                   |
| ----------------------------------------- | ------------------------------------------------------ |
| `npm ci`                                  | Install the dependencies                               |
| `npm run dev`                             | Development server                                     |
| `npm run build`                           | Production build in `dist/`                            |
| `npm run preview`                         | Serve the build                                        |
| `npm test` / `npm run test:watch`         | Run the tests once / on every change                   |
| `npm run coverage`                        | Tests with the 90% coverage threshold                  |
| `npm run lint` / `npm run lint:fix`       | ESLint                                                 |
| `npm run format` / `npm run format:check` | Prettier                                               |
| `npm run check`                           | Svelte and type check                                  |
| `npm run check:offline`                   | Use the built app in a browser with the server stopped |

`check:offline` needs a build first, and once: `npx playwright install chromium`.

## Publish on Vercel

1. Push the repository to GitHub.
2. In Vercel, import it with the project name `the-woodworker-toolbox`. That gives `the-woodworker-toolbox.vercel.app` if the name is free. `vercel.json` holds the build settings.
3. On a real phone, test the leveler, then install the app and open it offline.

Keep the address once people use the app: lists are saved per web address, so users of a new address start with empty lists.

## Licence

Copyright (C) 2026 Jason Mejane

[GPL-3.0-only](LICENSE). Some tool icons are modified Google Material icons (Apache 2.0). These and the bundled libraries are listed in [third-party licences](public/third-party-licenses.txt).

Design decisions: [docs/adr/](docs/adr/0001-static-pwa-with-corrected-results.md).
