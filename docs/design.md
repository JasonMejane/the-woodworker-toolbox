# Design

Flat panels, no shadow, no web font, no animation. The tokens and classes are in `src/app.css`, the shell (header, tabs, scrolling `<main>`) in `src/App.svelte`. Component CSS holds only what these do not cover.

## Tokens

Dark "Walnut" is the default; light "Shop drawing" applies under `prefers-color-scheme: light`.

| Token           | Use                                           | Dark      | Light     |
| --------------- | --------------------------------------------- | --------- | --------- |
| `--bg`          | page                                          | `#1b1815` | `#f6f1e7` |
| `--surface`     | header, tabs, panels, tiles                   | `#28231e` | `#ffffff` |
| `--field`       | inputs                                        | `#120f0d` | `#ffffff` |
| `--text`        | text, focus ring                              | `#f7f1e8` | `#231c14` |
| `--text-muted`  | secondary text                                | `#cbbfaf` | `#5e5244` |
| `--placeholder` | placeholders, on `--field`                    | `#a39787` | `#6f6252` |
| `--accent`      | links, buttons, results                       | `#ffaa5c` | `#8f4310` |
| `--on-accent`   | text on `--accent`                            | `#1b1815` | `#ffffff` |
| `--danger-text` | errors, delete buttons                        | `#ffb0a6` | `#a8201a` |
| `--success`     | success                                       | `#74d99a` | `#1f6b3a` |
| `--border`      | outline of a control                          | `#8f8271` | `#857560` |
| `--line`        | decorative separator, never a control outline | `#443b32` | `#ddd2bf` |

- Spacing: `--space-xs` 4, `--space-s` 8, `--space-m` 12, `--space-l` 16, `--space-xl` 24 px. Radius: `--radius` 10px.
- Height of a control: `--control`, 48px, or 40px with a fine pointer.
- Text: body and labels 1rem, `--size-small` 0.875rem, `--size-h2` 1.25rem, `--size-h1` 1.375rem, `--size-result` 1.75rem, `--size-angle` 5rem (leveler).
- The header and page colours are repeated in `index.html` (`theme-color`) and `vite.config.js` (manifest, dark only).

## Classes

**`.field`**: label above its control, which fills the width. `NumberField` already uses it.

```html
<div class="field"><label for="x">Species</label><input id="x" type="text" /></div>
```

**`.fields`**: grid of fields, one to three columns depending on the room.

```html
<div class="fields"><NumberField … /><NumberField … /></div>
```

**`.button`**, with `.primary` (filled, one per screen) or `.danger`; **`.actions`**: a row of buttons that wraps.

```html
<div class="actions">
  <button type="button" class="button primary">Add to tally</button>
  <button type="button" class="button danger">Clear</button>
</div>
```

**`.results`**: panel with an accent edge. Each `<p>` is a line with the label left and the `.value` right; a `<dl>` works too. **`.message`**: error text.

```html
<div class="results" role="status">
  <p>Cost: <span class="value">$12.00</span></p>
</div>
```

**`.panes`**: exactly two children, `.results` first. Stacked, the results come first and stick under the header. From 32em of content width, the results go to the right column.

```html
<div class="panes">
  <div class="results" role="status">…</div>
  <div><div class="fields">…</div></div>
</div>
```

- `.results` must be a direct child of `.panes`, or it does not stick: put `role="status"` or `aria-live` on it, not on a wrapper.
- Stacked, the panel is at most half the screen high and scrolls inside. Keep it to a few lines.

**`.list`**: list with separators; each `<li>` is a centred flex row.

```html
<ul class="list">
  <li><span>1 + 2 = 3</span><button type="button" class="button">↷</button></li>
</ul>
```

**`.narrow`**: at most 35rem (560px) wide, for forms and text.

**`.artwork`**: on every drawing from `public/tools/`. Recolours the white lines in the light theme; the files stay unchanged.

```html
<img class="artwork" src="tools/calc.svg" alt="" />
```

## Breakpoints

| Condition                                             | Effect                                                   |
| ----------------------------------------------------- | -------------------------------------------------------- |
| default                                               | tabs at the bottom                                       |
| `min-width: 1024px`                                   | tabs in a left rail, content at most 1100px wide         |
| `min-width: 481px`, `max-height: 480px`, landscape    | left rail, slimmer header; written after the width rules |
| `@container (min-width: 32em)`, the width of `<main>` | `.panes` in two columns                                  |
| `min-height: 26em`                                    | stacked `.panes` results stick                           |

Prefer `@container` for the inside of a screen: the rail takes width that a media query does not see. Its `em` also brings back one column when the text is larger.

## Accessibility

- Contrast: text 4.5:1, control outlines 3:1, in both themes. Compute it for any new pair.
- Never colour alone: add a word, a weight or a bar.
- Touch targets at least 44px. Keep the global focus ring.
- Usable with text at 200% and at 320px wide: sizes in `rem` or `em`, `min-width: 0` in grids, no `overflow-wrap: anywhere` on words. `<body>` hyphenates in the language of `<html lang>`.
- `<main>` scrolls, not the page. A view change focuses the `h1` and returns the tool list to its scroll position: a screen must not take the focus when it opens.
- Put any transition inside `@media (prefers-reduced-motion: no-preference)`.
- Status messages: `tools.common.status.*` in a `role="status"` element that is already in the page before its text changes. Undo uses `tools.common.buttons.restore`.

`scripts/check-offline.mjs` needs `main li img` (10), one `main img` in Triangle, `output.value` in the calculator, a visible direct child of `main`, and the level-1 heading.

## Remaining packages

Delete the component CSS that a shared class replaces. All texts are in place: `tools.common.results` and `tools.common.status` (`added`, `saved`, `rowDeleted`, `rowRestored`, `blankRow`).

- **WP2 Lists**: CheckableList, ClearRestore, CutList, ShoppingList and tests. Undo for a deleted row with the Restore label, delete button away from the check button, two-line rows under 480px with full names, sticky total, blank rows refused (saved ones kept), focus back to the first field after adding, a status message.
- **WP3 Board foot**: BoardFoot, Tally and tests. Results visible above the fields, undo for a deleted tally row, status messages for Add to tally and Save species. Tests find the outputs by the names Cost, With taxes, Tally.
- **WP4 Calculator, Leveler** and tests. Display and keys visible together in landscape, keys at least 44px at 360px wide, key labels that survive 200% text, large angle and a full-width verdict using text and colour. Calculator tests take the 1st and 2nd status elements.
- **WP5 Converter, Spacing, Triangle, TapDrillChart** and tests. Results visible above the fields. Converter and Spacing tests expect exact texts inside one status and no Restore button; Triangle tests read definition elements. Spacing can list up to 1,000 centres.
- **WP6 ToolList, Settings, About** and tests. Tiles in 2 columns on phones, 5 on desktop; About links at least 44px high.
