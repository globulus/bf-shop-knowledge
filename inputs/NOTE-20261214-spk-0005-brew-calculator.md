---
date: 2026-12-14
type: document
language: en
client_people: []
our_people:
  - "globulus"
corrects: null
---

# Brew calculator (from spike SPK-0005)

A research spike tried this idea before anything was planned: on its own, without a look at this product's requirements, decisions or code, at effort `poc`. Everything of it is in `spikes/SPK-0005-brew-calculator/`.

How to read this note:

- **What was asked** and **Decided** are what people said. Requirements come from these.
- **Assumed** is what the spike's agents suggested and nobody put in their own words. Treat each as a gap that is still open, with a suggestion.
- **What the spike found** says what is possible, what it takes and what is not settled. It is evidence, never a wish: what the prototype happens to do is no requirement, and its look is no design, unless What was asked or Decided says so.
- Requirements that cite this note have code to start from: Globuli hands the prototype to their planner (D-1001). Keep the note among their `sources`.

## What was asked

`spikes/SPK-0005-brew-calculator/notes/brew.md`:

> # Brew calculator
>
> People who buy a dripper or a French press keep asking how much coffee to use.
>
> A small calculator: pick a method (pour-over, French press, espresso), type how many
> millilitres you want to drink, and it says how many grams of coffee and how much water.

`spikes/SPK-0005-brew-calculator/notes/note-1.md`:

> Later it could sit on the web shop's pages, so write it in React and TypeScript like the shop. Keep it small: one component and its sums.

## Decided

Nothing beyond what was asked.

## Assumed

- For espresso, what should the user type: a number of shots, or millilitres like the other methods? Suggested: Number of shots (1–4), showing coffee dose and cup yield, no water to pour
- Which coffee-to-water ratios should the calculator use, and what range of drink sizes should it accept? Suggested: Use the plan's defaults (1:16 pour-over, 1:14 French press, 50–1500 ml)

## What the spike found

## SPK-0005: Brew calculator — report

A greenfield spike at effort `poc`. Sources: [plan.md](plan.md),
[questions.md](questions.md), [build.md](build.md), [tests.md](tests.md),
[files.md](files.md) and the prototype in `prototype/`. There is no
`review.md`.

### Answer

Can one small React + TypeScript component turn a brewing method and a
wanted drink volume into a coffee dose and a water amount a home brewer can
follow? **Yes.** One component (`BrewCalculator.tsx`) and one file of pure
sums (`brew.ts`) do it for pour-over and French press from millilitres, and
for espresso from a number of shots, with no back end. The tester's own
hand-worked cases matched the page exactly, and every bad input got a
message. The ratios behind the numbers are assumed defaults nobody has
checked, so the shop has to settle them before this goes live.

### What was shown

| Claim | Result | What shows it |
|---|---|---|
| C-1 dose and water for pour-over and French press | holds | `prototype/src/brew.test.ts` (part of 44 passing tests, run by builder and tester). The tester worked five cases by hand and typed them in the running page: pour-over 400 ml → 29 g / 457 g, 333 ml → 24 g / 381 g; French press 350 ml → 29 g / 408 g, 1500 ml → 125 g / 1750 g; a pasted "450" → 32 g / 514 g. All matched exactly; water to pour is always more than the drink, so absorption is counted ([tests.md](tests.md), C-1). Screenshots `evidence/C-1-pour-over-400ml.png`, `evidence/C-1-french-press-350ml.png`. |
| C-2 espresso from the same component | holds | Choosing espresso changes the input to "How many shots? (1–4)"; 2 shots → "Coffee: 36 g", "In the cup: 72 g of espresso", no water line; 3 shots → 54 g / 108 g ([tests.md](tests.md), C-2). Screenshot `evidence/C-2-espresso-2-shots.png`; unit and component tests in `prototype/src/`. |
| C-3 bad input: a message, never `NaN`, `Infinity` or a crash | holds | The tester typed 27 bad inputs per method (0, -5, abc, empty, 5000, 250.5, `1e3`, `Infinity`, `NaN`, `0x10`, `1,5`, non-Latin digits, a 21-digit number, pasted text, …). Each showed a message and no numbers. The only console error was a 404 for `/favicon.ico` on page load, not from the calculator ([tests.md](tests.md), C-3). Screenshots `evidence/C-3-typed-letters.png`, `evidence/C-3-empty.png`. |
| C-4 one component and its sums, no back end | holds | Source: `brew.ts` (pure), `BrewCalculator.tsx` (no props), their tests, and `main.tsx` + `index.html` that only mount it. A search for fetch, XHR, storage, IndexedDB, WebSocket, sendBeacon, cookie and EventSource found nothing; the network panel showed no request from using the page ([tests.md](tests.md), C-4; `evidence/build/C-4-one-component-no-back-end.md`). |
| C-5 a home brewer can follow the result | holds, as far as an agent can judge | Each number is labelled and in whole grams, with a one-line hint: "Coffee: 18 g — Weigh the ground coffee.", "Water to pour: 286 g (286 ml)", "In the cup: 72 g of espresso — Stop the shot when the cup weighs this much." No ratio is shown as the result ([tests.md](tests.md), C-5). Screenshots `evidence/C-5-pour-over-250ml.png`, `evidence/C-5-french-press-500ml.png`, `evidence/C-5-espresso-2-shots.png`. No real home brewer read it. |

### What was not

- **The ratios, absorption and espresso recipe are not checked.** 1:16
  pour-over, 1:14 French press, 2 g water kept per gram of coffee, and
  18 g in / 36 g out per shot are common starting points the plan picked
  ([plan.md](plan.md), "What is faked"); the answer to question 2 took them
  as they are. No source or barista confirmed them.
- **The input limits** (50–1500 ml, 1–4 shots) were picked, not asked.
- **No person tried it.** C-5 was judged by the tester agent, not by a home
  brewer.
- **Localisation.** All text sits in one English `messages` object in
  `BrewCalculator.tsx`; no localisation library, no second language.
- **Look and placement.** Plain elements with inline styles, mounted on a
  page of its own. No shop design, no shop page, no phone width tried
  ([tests.md](tests.md), "Beyond the claims").
- **The production bundle in a real browser.** It was built (`npm run build`
  clean) and driven in jsdom by the builder, but the tester used the dev
  server.
- **Left out by plan:** a user-set strength, other methods (AeroPress, moka
  pot, cold brew), cups or ounces, grind, time, temperature.
- Small behaviours seen and left as they are: switching method resets the
  amount to that method's default; "250." and "+300" are read as numbers;
  a missing favicon logs a 404.

### What it would take

- **Parts:** the sums module, the component styled with the shop's own
  look and text through its localisation, a place on the shop's pages to
  mount it, and the recipe values confirmed by someone who knows coffee.
- **What can be taken over** ([files.md](files.md)): `src/brew.ts` and both
  test files as they are; `src/BrewCalculator.tsx` with work (move its
  `messages` into the localisation mechanism, replace inline styles with
  the shop's components). The page, scripts and toolchain files are
  throwaway.
- **Risks left:**
  - The recipe values are the whole product. If they are wrong, every
    answer is wrong, however well the code works.
  - Dose and water are each rounded on their own, so the shown dose times
    the ratio is not exactly the shown water (18 g × 16 = 288, shown 286).
    Within the plan's ±1 g on the drink, but a brewer who checks the sum
    may wonder ([prototype/src/brew.ts](prototype/src/brew.ts) lines 91–97).
  - Text input with `inputMode="numeric"` was chosen over a number field
    ([build.md](build.md), "Decisions"); on phones it was not tried.

### What to decide

1. **Which ratios, absorption and espresso recipe the shop stands
   behind.** Suggestion: keep 1:16, 1:14, 2 g and 18 g → 36 g as the
   defaults, and have someone at the shop who brews confirm them before
   launch.
2. **Whether the user can make it stronger or weaker.** Suggestion: not in
   the first version; add a stronger / weaker choice later if customers
   ask (plan option 3).
3. **Which methods and units to offer.** Suggestion: the three tried here,
   in millilitres and shots; add others only when the shop sells the gear
   for them.
4. **Where it sits in the shop.** Suggestion: on the product pages of
   drippers, French presses and espresso gear, with the method picked to
   match the product.
