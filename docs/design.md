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
<div class="results">
  <p>Cost: <span class="value">$12.00</span></p>
</div>
```

**`.notice`**: short success message under a form; it keeps its height when empty. Put a `.message` inside for an error.

```html
<p class="notice" role="status"><span>Added</span></p>
```

**`.panes`**: exactly two children, `.results` first. Stacked, the results come first and stick under the header. From 32em of content width, the results go to the right column.

```html
<div class="panes">
  <div class="results">…</div>
  <div><div class="fields">…</div></div>
</div>
<Announcer text="Cost: $12.00" />
```

- `.results` must be a direct child of `.panes`, or it does not stick. Results that change while typing are announced with `Announcer`, not with `role="status"` on the panel; an `<output>` in it needs `aria-live="off"`.
- Stacked, the panel is at most half the screen high and scrolls inside. Keep it to a few lines.
- The tally total and the shopping total are outside `.panes` and repeat its sticky condition.
- On short screens every `.results` panel is compact. Do not reserve height in it.

**`.list`**: list with separators; each `<li>` is a centred flex row.

```html
<ul class="list">
  <li><span>1 + 2 = 3</span><button type="button" class="button">↷</button></li>
</ul>
```

**`.narrow`**: at most 35rem (560px) wide, for forms and text. As the direct child of `<main>`, it also centres the header on that width.

**`.artwork`**: on every drawing from `public/tools/`. Recolours the white lines in the light theme; the files stay unchanged.

```html
<img class="artwork" src="tools/calc.svg" alt="" />
```

## Shared components

- `Announcer`: hidden status message for screen readers, one second after the last change of its `text`. Give it the main result only, and an empty text when there is none. Goes after `.panes`.
- `NumberField`: label, unit and number input.
- `CheckableList`: the cut and shopping lists. Refuses blank rows, says when it is empty, returns to the first field after adding. From 36em the form and the rows share their column widths: change both together.
- `labelRowAction`: accessible name of a row's button, "Delete row 2: Oak", or "Delete row 2" without a name.
- `ClearRestore`: one button that clears, then restores. Give it a `restoreLabel` when a row can be restored next to it.
- `UndoDelete`: `remove(item)` deletes a row and shows a bar with "Restore row"; call `forget()` when the whole list is replaced. The caller moves the focus. Its parent element must hold the whole list: near the end, it keeps that element's height so that the rows do not move, until the window changes width (rotation; a phone keyboard changes only the height).
- `BreakableName`: a tool name that can wrap after its slash.

## Breakpoints

| Condition                                             | Effect                                                   |
| ----------------------------------------------------- | -------------------------------------------------------- |
| default                                               | tabs at the bottom                                       |
| `min-width: 1024px`                                   | tabs in a left rail                                      |
| `min-width: 481px`, `max-height: 480px`, landscape    | left rail, slimmer header; written after the width rules |
| `@container (min-width: 32em)`, the width of `<main>` | `.panes` in two columns                                  |
| `@container (min-width: 36em)`                        | checkable rows on one line; below, two lines and 44px    |
| `min-height: 26em` and `min-width: 20em`              | stacked results and totals stick                         |
| `max-height: 27.5em`                                  | compact `.results`                                       |

The content is at most 1100px wide and centred, with the header on the same edges (`--content-width` and `--gutter` in `src/App.svelte`).

Prefer `@container` for the inside of a screen: the rail takes width that a media query does not see. Its `em` also brings back one column when the text is larger.

## Accessibility

- Contrast: text 4.5:1, control outlines 3:1, in both themes. Compute it for any new pair.
- Never colour alone: add a word, a weight or a bar. An invisible bold copy of each tab label keeps the rail from changing width.
- Touch targets at least 44px. Keep the global focus ring.
- Usable with text at 200% and at 320px wide: sizes in `rem` or `em`, `min-width: 0` in grids, no `overflow-wrap: anywhere` on words. `<body>` hyphenates in the language of `<html lang>`.
- `interactive-widget=resizes-content` in `index.html` shrinks the page above the Android keyboard, so sticky results stay visible.
- `<main>` scrolls, not the page. The tab of the open screen scrolls it back to the top. A view change focuses the `h1` and returns the tool list to its scroll position: a screen must not take the focus when it opens.
- Deleting or checking a row by touch must not scroll: `focus({ preventScroll: true })`. From the keyboard (`event.detail` is 0), the focus scrolls into view, clear of the undo bar.
- A label before a value ends with `tools.common.colon`: French puts a space before it.
- The titles shrink with the screen (`9vw`), so that large text does not cut a word.
- Put any transition inside `@media (prefers-reduced-motion: no-preference)`.
- Status messages: `tools.common.status.*` in a `role="status"` element that is already in the page before its text changes. Two undo buttons on one screen never share a name: "Restore row", "Restore list", "Restore tally".

`scripts/check-offline.mjs` needs `main li img` (10), one `main img` in Triangle, `output.value` in the calculator, a visible direct child of `main`, and the level-1 heading.
