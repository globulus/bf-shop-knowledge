# SPK-0005 test report — RUN-20261214T204725Z-spike-tester

## Asked

Test the claims C-1 to C-5 of the `poc` prototype "Brew calculator"
(plan: `spikes/SPK-0005-brew-calculator/plan.md`, both questions answered
with the plan's suggestions) in the running app, as the plan says each is
proven. Branch `spike/SPK-0005`, HEAD `ae4f9db`.

## Did

Installed and started the app as `SPIKE.md` says. Ran the suite once, as
C-1 asks. Then used the page at http://localhost:5173/ in the shared
Chrome (DevTools tools): typed my own amounts (not the builder's), worked
the results out by hand, typed bad input (the plan's list plus 11 more,
for each method), typed with the keyboard, pasted text, reloaded, and
read the console and the network list. Read the source tree for C-4.
I wrote no test of my own, because a user can use the page, and I changed
no code of the prototype.

## Claims

| Claim | Result | What I did | What I saw |
|---|---|---|---|
| C-1 dose and water, pour-over / French press | holds | Ran `npm test` (2 files, 44 passed). Worked these out by hand from dose = drink ÷ (ratio − 2), water = dose × ratio, rounded at the end, then typed them in: pour-over 400 → 28.57 / 457.1; pour-over 333 → 23.79 / 380.6; French press 350 → 29.17 / 408.3; French press 1500 → 125 / 1750; pasted "  450⏎" for pour-over → 32.14 / 514.3 | Page showed 29 g / 457 g; 24 g / 381 g; 29 g / 408 g; 125 g / 1750 g; 32 g / 514 g. All match exactly. Water is always more than the drink, so absorption is counted. `C-1-pour-over-400ml.png`, `C-1-french-press-350ml.png` |
| C-2 espresso by shots | holds | Picked Espresso, typed 3, then 2 | Label changed to "How many shots? (1–4)". 3 → "Coffee: 54 g", "In the cup: 108 g of espresso". 2 → "Coffee: 36 g", "In the cup: 72 g of espresso". No water line. `C-2-espresso-2-shots.png` |
| C-3 bad input | holds | For each method I typed 0, -5, abc, empty, 5000, 250.5, spaces only, 1e3, Infinity, NaN, 0x10, 12abc, -0, 1,5, Arabic-Indic digits ٣٠٠, and a 21-digit number. Also typed "abc" with the keyboard after "250", pasted the text "Two big mugs, please (about 600 ml)", and cleared the field. Then read the console | A message every time ("Type at least 50 ml.", "Type at most 4 shots.", "Type a number, digits only.", "Type a whole number, without decimals.", "Type an amount."). No numbers, no NaN or Infinity, no crash, and the field shows as invalid. The only console error is a 404 for `/favicon.ico` when the page loads, not from the calculator. `C-3-typed-letters.png`, `C-3-empty.png` |
| C-4 one component, no back end | holds | Listed `src/` and read `main.tsx`. Searched `src` and `index.html` for fetch, XMLHttpRequest, storage, indexedDB, WebSocket, sendBeacon, cookie and EventSource. Read the DevTools network list after using the page, then again after a reload and method switches | Files: `brew.ts` (sums, pure), `BrewCalculator.tsx` (one component, no props), their two tests, and `main.tsx` + `index.html`, which only mount it. The search found nothing. Every request was a page-load GET for a module or the favicon. No request came from typing or switching method. No server beyond Vite's static dev server. Nothing to see, so no screenshot |
| C-5 readable result | holds | Read the result for each method's default, as a home brewer would | "Coffee: 18 g — Weigh the ground coffee." / "Water to pour: 286 g (286 ml) — The grounds keep some water…". French press: 42 g / 583 g. Espresso: 36 g / "In the cup: 72 g of espresso — Stop the shot when the cup weighs this much." Each number has a label and whole grams, and no ratio is shown as the result. `C-5-pour-over-250ml.png`, `C-5-french-press-500ml.png`, `C-5-espresso-2-shots.png` |

Answer to the spike's question, as this test saw it: **yes**, for all
three methods, with espresso taking shots as its input.

## Beyond the claims

- The page requests `/favicon.ico`, gets a 404, and the browser logs it as a
  console error. It doesn't touch the calculator. Polish, and at `poc` that
  is no finding.
- The input takes forms a user would hardly type: "250." and "+300" read
  as 250 and 300. Spaces around a number are trimmed. That is harmless.
- For espresso, 250.5 reads "Type at most 4 shots." (range is checked before
  "whole number"). The builder's report says this is on purpose.
- Choosing a method resets the amount to that method's default. `SPIKE.md`
  and the build report both say so. It means you can't keep 350 ml when
  switching from pour-over to French press.
- In this browser, Meta+A didn't select the field's text, so the keyboard
  "abc" ended up as "250abc". The result was still the right message.
- Not done, as effort `poc` doesn't ask for it: the phone's width, and the
  production bundle in a real browser. `npm run build` passed: `tsc` clean,
  Vite built a 222 kB bundle.
- The plan lists everything it fakes. The page says so too (the note under
  the result), and I saw no faking beyond that list.

## How it was run

From the workspace root (`/Users/Shared/Globuli-bf/worktrees/ShopStack/SPK-0005`),
Node as installed:

```sh
npm install        # up to date, 0 vulnerabilities
npm test           # 2 files, 44 passed
npm run build      # tsc --noEmit clean, vite build OK
npm run dev -- --port 5173 --strictPort   # started detached, page at http://localhost:5173/
```

`SPIKE.md`'s instructions worked as written. I stopped the dev server
after testing (`curl` to port 5173 then failed to connect) and closed the
browser tab I had opened.
