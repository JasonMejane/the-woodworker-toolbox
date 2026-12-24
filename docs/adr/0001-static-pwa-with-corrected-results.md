# 0001: Static PWA with corrected results

## Context

The Android app can no longer be updated. Its ten tools need only arithmetic, forms, local data and one tilt sensor, all available in a browser. It has no tests, and some of its results are wrong.

## Decision

- A static, installable web app (Svelte 5 + Vite) without server or runtime dependency: nothing to run or pay for, it works offline, and there is little to keep up to date. Views are URL hashes; data is in localStorage.
- Real calculation bugs are fixed. Everything else gives the Android result.
- The calculator has its own evaluator (`src/tools/calc/evaluate.js`) instead of `eval`. Rewriting the formula into JavaScript for `eval` is what broke powers and percentages; `eval` also runs any code it is given and rules out a strict content security policy.

## Alternatives

- **Wrap the old Angular build as a PWA**: least work, but keeps an Angular 12 / Cordova code base, its wrong results and `eval`.
- **A single HTML file**: no build, but a hand-written service worker and no component tests.
- **SvelteKit or a router library**: a layer for a dozen flat views that the URL hash already covers.
- **IndexedDB**: asynchronous, for a few kilobytes of text.

## Consequences

- Users of the Android app start with empty lists: a website cannot read its data.
- The browser can erase the lists (site data cleared, long disuse on iPhone). The app asks for persistent storage, and there is no backup file yet.
- These results differ from Android. They are intended.

### Bugs fixed

| Tool       | Example                                                    | Android                   | New                    |
| ---------- | ---------------------------------------------------------- | ------------------------- | ---------------------- |
| Calculator | `1+(2+3)^2`                                                | 36                        | 26                     |
| Calculator | `4*(1+2)^2`                                                | 144                       | 36                     |
| Calculator | `1.5^2`                                                    | error                     | 2.25                   |
| Calculator | `2^2.5`                                                    | error                     | 5.65685424949238       |
| Calculator | `2^-1`                                                     | NaN                       | 0.5                    |
| Calculator | `2^(2)`                                                    | NaN                       | 4                      |
| Calculator | `2^3^2` (right to left)                                    | error                     | 512                    |
| Calculator | `5--3`                                                     | error                     | 8                      |
| Calculator | `08+1`                                                     | error                     | 9                      |
| Calculator | `100/5%`                                                   | 0.2                       | 2000                   |
| Calculator | `2^`, backspace, `3` (shows `23`)                          | NaN                       | 23                     |
| Calculator | `0.1+0.2`                                                  | 0.30000000000000004       | 0.3                    |
| Converter  | `7 1/2"`                                                   | 8 in                      | 7.5 in                 |
| Converter  | `5' 7 1/8"`                                                | 68 in                     | 67.125 in              |
| Converter  | `7-1/2`                                                    | 3.5 in                    | 7.5 in                 |
| Converter  | `1'-6"`                                                    | 6 in                      | 18 in                  |
| Converter  | `2,5`                                                      | 2 in                      | 2.5 in                 |
| Converter  | `5’ 7”` (iPhone quotes)                                    | 12 in                     | 67 in                  |
| Converter  | `5' 7''`                                                   | 144 in                    | 67 in                  |
| Converter  | `11.999`                                                   | `0' 11 1/1"`              | `1' 0"`                |
| Converter  | `0.1875`, decimal inches                                   | 0.187                     | 0.188                  |
| Converter  | `-5`                                                       | `-1' 7"`                  | `-0' 5"`               |
| Converter  | `-5' 7"`                                                   | -53 in                    | -67 in                 |
| Converter  | `1/0`                                                      | `Infinity' NaN -1/64"`    | 0                      |
| Spacing    | length 96, width 1.5, 17 elements: last centre             | 91.39                     | 91.33                  |
| Spacing    | length 0.8, width 0.1, max gap 0.2                         | 3 elements                | 2 elements             |
| Spacing    | length 10, width 3, 4 elements                             | gap -0.4                  | "does not fit"         |
| Spacing    | length 96, width 1.5, 2.5 elements                         | gap 26.36                 | "whole number" message |
| Spacing    | length 3, width 1, max gap 4                               | 0 elements, centre at 3.5 | 0 elements, no centre  |
| Spacing    | length 96, width 1.5: 5 elements, type max gap 4, erase it | stays at 17               | 0 elements             |
| Triangle   | A 100, x 1°: B                                             | 2                         | 1.75                   |
| Triangle   | A 10, x 30°: B                                             | 5.78                      | 5.77                   |
| Triangle   | A 0.1, C 0.11: x                                           | 26.57°                    | 24.62°                 |
| Triangle   | change a value after a result                              | old result stays          | new result, live       |
| Triangle   | A 5, C 3                                                   | NaN                       | "impossible" message   |
| Triangle   | A 10, x 95°                                                | C -114.74                 | "impossible" message   |
| Triangle   | A 1, B 8: y                                                | 7.1299999999999955°       | 7.13°                  |
| Board foot | save "Oak" at 5, then "oak" at 6, type "oak"               | price 5                   | price 6                |
| Leveler    | device without a tilt sensor                               | 0°, "level"               | "not supported"        |
| Tap drill  | #12-24                                                     | `11/64#`                  | `11/64"`               |

### Choices

| Tool          | Example                                       | Android | New |
| ------------- | --------------------------------------------- | ------- | --- |
| Calculator    | `sin(30)` (degrees, not radians)              | -0.988  | 0.5 |
| Calculator    | `asin(0.5)`                                   | 0.524   | 30  |
| Calculator    | `200+10%`                                     | 200.1   | 220 |
| Calculator    | `200-10%`                                     | 199.9   | 180 |
| Shopping list | price 5, quantity 0 (empty still counts as 1) | 5       | 0   |

### Found while planning

| Tool       | Example                                                 | Android      | New          |
| ---------- | ------------------------------------------------------- | ------------ | ------------ |
| Calculator | `50%2`                                                  | 0.0499       | error        |
| Converter  | `7 1/2'` (read as feet)                                 | 19 in        | 90 in        |
| Converter  | `0.0394`: nearest 64th, taken from the unrounded length | `0' 0 1/32"` | `0' 0 3/64"` |

### Other differences

| Tool              | Example                                                 | Android          | New           |
| ----------------- | ------------------------------------------------------- | ---------------- | ------------- |
| Converter         | `5, 6` (unreadable input is now 0)                      | 11 in            | 0             |
| Converter         | `1e3`                                                   | 1000 in          | 0             |
| Converter         | `1/2/3`                                                 | 0.5 in           | 0             |
| Converter         | `5;`                                                    | 5 in             | 0             |
| Converter         | `5ft` or `5pi` (units typed as letters)                 | 5 in             | 60 in         |
| Converter         | `5ft 7in`                                               | 12 in            | 67 in         |
| Converter         | `5 ft. 7 in.` or `5 feet 7 inches`                      | 0                | 67 in         |
| Converter         | `7–1/2` (long dash)                                     | 3.5 in           | 7.5 in        |
| Converter         | `  5` (leading spaces)                                  | 0                | 5 in          |
| Calculator        | `2**3` (`*` pressed twice)                              | 8                | error         |
| Calculator        | `5//3`                                                  | 5                | error         |
| Calculator        | `0/0`                                                   | NaN              | error         |
| Triangle          | one side and both angles, adding up to 90°              | no result        | solved        |
| Spacing           | more than 1,000 elements                                | computed         | refused       |
| Board foot        | 1 in × 1 in × 3 ft at 2.30: cost on the saved tally row | $0.58            | $0.57         |
| Board foot        | that board saved twice: tally total, now the rows' sum  | $1.15            | $1.14         |
| Board foot        | "Add to tally" with nothing typed                       | adds a $0.00 row | refused       |
| Lists             | "Add row" with nothing typed                            | adds a blank row | refused       |
| Lists, Board foot | delete a row                                            | permanent        | can be undone |
