# SPK-0005 build report — RUN-20261214T204320Z-spike-builder

## Asked

Build the greenfield `poc` prototype for SPK-0005 "Brew calculator", as the
plan says: `src/brew.ts` (sums), `src/brew.test.ts`, `src/BrewCalculator.tsx`
(one component), `src/BrewCalculator.test.tsx`, `index.html` + `src/main.tsx`.
Both questions are answered with the plan's suggestions (espresso as 1–4
shots; 1:16 / 1:14, absorption 2, 50–1500 ml).

## Done

Commits on `spike/SPK-0005`:

- `565f8a4` chore: `.gitignore` (node_modules, dist, coverage).
- `1e2c697` sums and unit tests; toolchain (Vite, Vitest, TS).
- `e3fca11` component, its tests, the page.
- `ae4f9db` `SPIKE.md`, throwaway `scripts/smoke.mjs`, singular "1 shot" message.

Checks I ran:

- `npm test`: 2 files, 44 tests, all pass.
- `npm run build`: `tsc --noEmit` clean, Vite build OK.
- `node scripts/smoke.mjs`: the Vite dev server serves `/` (200, has `#root`)
  and `/src/main.tsx` (200). Then the production bundle is loaded in jsdom and
  driven through 19 inputs: every result matched the plan, with no
  fetch/XHR/storage use and no console errors.

## Claims

| Claim | Holds? | Evidence |
|---|---|---|
| C-1 dose and water, pour-over / French press | Yes: 250 ml → 18 g / 286 g; 500 ml → 42 g / 583 g; 400 ml pour-over → 29 / 457 and 350 ml French press → 29 / 408 (checked by hand); the ±1 g balance holds for every ml from 50 to 1500 | `evidence/build/C-1-dose-and-water.md` |
| C-2 espresso by shots | Yes: label switches to shots; 2 shots → 36 g / 72 g in the cup; no water line | `evidence/build/C-2-espresso-shots.md` |
| C-3 bad input | Yes: 0, -5, abc, empty, 5000, 250.5, a pasted text and 1e3 each show a message, never NaN, no throw | `evidence/build/C-3-bad-input.md` |
| C-4 one component, no back end | Yes: `brew.ts` + `BrewCalculator.tsx`, no props; `rg` finds no fetch/storage; no calls at runtime | `evidence/build/C-4-one-component-no-back-end.md` |
| C-5 readable result | Yes in text: "Coffee: 18 g", "Water to pour: 286 g (286 ml)", whole grams, a hint line each | `evidence/build/C-5-readable-result.md` |

Answer to the spike's question, as far as this run could see: **yes**, for
all three methods, with espresso taking shots as its input.

## Install, start, seed

Node 20+ (run with v24.21.0). From the repo root:

```sh
npm install
npm test
npm run build
npm run dev          # http://localhost:5173/
node scripts/smoke.mjs   # after npm run build
```

Nothing to seed. See `SPIKE.md` for the cases to try.

## Decisions

- **Text input, not `type="number"`.** A browser's number input reports typed
  letters as empty, so "abc" would read as "Type an amount". A text input with
  `inputMode="numeric"` lets `calculate` tell the cases apart and still shows
  a number pad on phones.
- **Range checked before "whole number".** So `-5.5` reads "at least 50 ml"
  and `250.5` reads "whole number".
- **Switching method resets the amount** to that method's default (250 ml,
  500 ml, 2 shots), so 250 never shows as "too many shots" just after
  choosing espresso. Typing 250 for espresso still shows "Type at most 4 shots."
- **No `@testing-library/jest-dom`**: the plan doesn't allow it, so the
  component tests use plain `textContent` assertions.
- `@testing-library/dom` is in `node_modules` as a peer dependency npm
  installed with `@testing-library/react`. It is not in `package.json`.
- What is faked says so on the page (a note under the result) and in the code
  (comments in `brew.ts` and `BrewCalculator.tsx`).

## Not done

- **No real browser.** This run has no browser tool, so there are no
  screenshots (C-5), no network panel (C-4) and no browser console (C-3). The
  page was driven in jsdom from the built bundle instead. To check, run
  `npm run dev`, open http://localhost:5173/ and go through the table in
  `SPIKE.md` with the devtools open.
- Left out as the plan says: a ratio the user can change, other methods,
  other units, placement on a shop page.

## Hand-over

| File | Status |
|---|---|
| `src/brew.ts` | ready: pure sums, typed result, one recipe table (the values are assumed defaults) |
| `src/brew.test.ts` | ready |
| `src/BrewCalculator.tsx` | needs work: no localisation library (text sits in `messages`), inline styles, no shop design |
| `src/BrewCalculator.test.tsx` | ready |
| `src/main.tsx`, `index.html` | throwaway: a page just for this prototype |
| `scripts/smoke.mjs` | throwaway |
| `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts` | throwaway: the spike's own toolchain |
| `SPIKE.md`, `.gitignore` | throwaway |
