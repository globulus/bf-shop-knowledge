# C-4: one component and its sums, no back end

Source of the prototype (`src/`):

| File | What |
|---|---|
| `brew.ts` | the sums: method table and `calculate()`, pure functions |
| `brew.test.ts` | unit tests |
| `BrewCalculator.tsx` | the one component, `BrewCalculator()`, no props |
| `BrewCalculator.test.tsx` | component tests |
| `main.tsx` | mounts the component on `index.html` |

The component's only state is the chosen method and the typed text
(`useState`); the numbers come from `calculate()` in `brew.ts`.

Search for network or storage use:

```
$ rg -n "fetch|XMLHttpRequest|localStorage|sessionStorage|indexedDB|WebSocket" src
(no output)
```

Runtime: `node scripts/smoke.mjs` wraps `fetch`, `XMLHttpRequest`,
`localStorage` and `sessionStorage` in the page before the bundle loads and
then uses the calculator through 19 inputs. Recorded calls: `"network": []`.

Not done: no browser network panel was opened (no browser in this run).
