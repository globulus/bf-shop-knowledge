# SPK-0005: Brew calculator — plan

A greenfield spike at effort `poc`. This plan uses the notes and
[fit.md](fit.md) only. There is no `research.md` and no answered question
yet. Where this plan picks a value the notes don't give, it says
**(assumed)**.

## Question

Can one small React + TypeScript component turn a brewing method and a
wanted drink volume into a coffee dose and a water amount that a home
brewer can follow?
([notes/brew.md](notes/brew.md) lines 5–6, [notes/note-1.md](notes/note-1.md)
line 1.)

- **Yes:** one component, with its sums in pure functions, takes pour-over,
  French press or espresso and an amount, and shows grams of coffee and
  water to pour. The numbers match the ratios below. Bad input gets a clear
  message, not `NaN` or a crash. Nothing else is needed: no back end, no
  second component.
- **No:** the sums can't be made right for all three methods with one
  input, or the component can't stay one small piece (it needs a back end,
  state outside itself, or several screens). Espresso failing alone is a
  **partly**.

## Claims

Riskiest first. "Builder" is the agent that builds the prototype. "Tester"
is the agent that tries the claims after it. Nothing of a product runs for
either; the prototype runs on its own.

### C-1: The sums give the right dose and water for pour-over and French press

The drink is less than the water poured: the grounds keep water
([fit.md](fit.md), assumption 2). The sums are:

- dose (g) = drink (ml) ÷ (ratio − absorption)
- water to pour (g) = dose × ratio

Defaults **(assumed)**, from common starting points, not from a source in
this spike:

| Method | Ratio (water : coffee) | Absorption (g water per g coffee) |
|---|---|---|
| Pour-over | 16 | 2 |
| French press | 14 | 2 |

1 ml of water is taken as 1 g ([fit.md](fit.md), assumption 4).
Dose and water are rounded to whole grams **(assumed)**.

- **Builder:** writes unit tests for the pure functions with these cases,
  and runs them:
  - pour-over, 250 ml → 18 g coffee, 286 g water (250 ÷ 14 = 17.86 → 18;
    17.86 × 16 = 285.7 → 286; rounding happens after the sums, not before)
  - French press, 500 ml → 42 g coffee, 583 g water (500 ÷ 12 = 41.67 → 42;
    41.67 × 14 = 583.3 → 583)
  - for each method, water to pour minus what the grounds keep equals the
    drink, within rounding (±1 g).
- **Tester:** runs the test suite and sees it pass. Then computes two
  other cases by hand from the formula above (for example pour-over 400 ml,
  French press 350 ml), enters them in the running component, and checks
  the shown numbers match. It fails if water to pour equals the drink
  volume (absorption ignored), or if numbers differ by more than 1 g.

### C-2: Espresso gives a sensible answer from the same input

The weakest fit ([fit.md](fit.md), assumption 3). Nobody wants "250 ml of
espresso". **Chosen approach (assumed, see question 1):** for espresso the
input is the number of shots (1–4), not millilitres. One shot is 18 g of
coffee in and 36 g of espresso out (ratio 1:2 by weight of drink). The
component shows dose and yield ("36 g in the cup"), not water to pour:
the machine takes the water, the user doesn't measure it.

- **Builder:** unit tests: 1 shot → 18 g coffee, 36 g yield; 2 shots →
  36 g, 72 g. A component test: choosing espresso changes the input label
  to shots and hides "water to pour".
- **Tester:** in the running component, picks espresso, sees the input
  ask for shots, enters 2, and sees 36 g coffee and 72 g yield, with no
  water-to-pour line. It fails if espresso still asks for millilitres and
  answers e.g. "125 g coffee for 250 ml", or shows a water figure.

### C-3: Bad input gets a clear answer, never `NaN`, `Infinity` or a crash

Limits **(assumed, see question 2)**: pour-over and French press take
50–1500 ml, whole numbers; espresso takes 1–4 shots.

- **Builder:** unit tests: the pure functions refuse 0, negative, empty,
  non-numeric and too-large input with a typed result (not a thrown
  exception the component doesn't catch). A component test: typing `0`,
  `-5`, `abc`, empty, and `5000` each shows a message and no numbers.
- **Tester:** types the same values in the running component, plus a
  decimal (`250.5`) and a paste of text. Sees a message each time, no
  `NaN`, no blank result shown as numbers, no error in the browser console.

### C-4: It is one component and its sums, with no back end

From [notes/note-1.md](notes/note-1.md) line 1: "one component and its
sums".

- **Builder:** puts the sums in one module of pure functions
  (`brew.ts`) and the UI in one component (`BrewCalculator.tsx`). The
  component takes no required props and makes no network call.
- **Tester:** reads the prototype's source: one component file, one sums
  file, their tests, and the page that mounts it. Checks there is no
  `fetch`, no storage, no server. Opens the browser's network panel while
  using the calculator and sees no request after the page has loaded. It
  fails if the sums live inside the component, or if a second component
  or a server is needed.

### C-5: A home brewer can follow the result

The answer reads as an instruction, not as a ratio.

- **Builder:** a component test that, for pour-over 250 ml, the result
  text holds "18 g" of coffee and "286 g" (or "286 ml") of water, each with
  its label.
- **Tester:** uses the component as a home brewer would: picks a method,
  types an amount, and reads the result without knowing ratios. Takes a
  screenshot per method into `evidence/`. It fails if the result shows only
  a ratio, unlabelled numbers, or decimals finer than whole grams.

## Options

Effort is `poc`, so one option is built. The others are named so the
report can say what was left.

1. **Fixed ratio per method, drink volume in, absorption counted
   (chosen).** Smallest sum that gives an honest water figure. Risk: the
   default ratios are a choice, not a fact; mitigated by keeping them in
   one table in `brew.ts`.
2. **Fixed ratio, no absorption.** Simpler, but the brewer pours as much
   water as they want to drink and gets less in the cup
   ([fit.md](fit.md), assumption 2). Rejected.
3. **Ratio the user can change (a slider, "stronger / weaker").** More
   useful to some, but more UI and more to test, and the notes don't ask
   for it. Left out; noted as a next step.

## What is built

In order, riskiest first. Stack: React and TypeScript
([notes/note-1.md](notes/note-1.md) line 1), Vite to serve one page,
Vitest and React Testing Library for tests. If the prototype's repo
already has a React + TypeScript toolchain and test runner, the builder
uses that instead and adds nothing.

1. **`src/brew.ts`: the sums.** Method table (ratio, absorption, or shot
   size for espresso), `calculate(method, amount)` returning either
   `{ ok: true, coffeeG, waterG | yieldG }` or `{ ok: false, reason }`.
   Rounding at the end. For C-1, C-2, C-3.
2. **`src/brew.test.ts`: unit tests** for every case in C-1, C-2 and C-3.
3. **`src/BrewCalculator.tsx`: the component.** A method picker (three
   options), one number input whose label and unit follow the method
   (ml or shots), and a result area that shows the numbers or the
   reason the input is refused. All text comes from one `messages`
   object in the file, so it can be handed to a localisation library
   later ([fit.md](fit.md), assumption 8). For C-2, C-3, C-4, C-5.
4. **`src/BrewCalculator.test.tsx`: component tests** for C-2, C-3 and
   C-5.
5. **`index.html` + `src/main.tsx`: one page that mounts the component**,
   so the tester can use it in a browser. For C-4, C-5.

## What is faked

- **The ratios and absorption.** Picked as common starting points, not
  checked with a source or a barista. They are defaults, not advice.
- **Espresso as shots of 18 g → 36 g.** One fixed recipe. Real espresso
  depends on the machine, grind and basket.
- **Input limits** (50–1500 ml, 1–4 shots). Picked, not asked.
- **Localisation.** Text sits in one `messages` object in English. No
  localisation library, no second language.
- **Look.** Plain HTML elements with minimal styling. No shop design,
  no shop components (greenfield).
- **Placement on a shop page.** Not tried. The component is mounted on
  its own page.
- **Left out:** other methods (AeroPress, moka pot, cold brew), cups or
  ounces as units, a user-set ratio, grind size, brew time, temperature.

## Allowed

- Dependencies, only if the prototype's repo lacks them: `react`,
  `react-dom`, `typescript`, `vite`, `@vitejs/plugin-react`, `vitest`,
  `@testing-library/react`, `@testing-library/user-event`, `jsdom`, and
  the matching `@types/react` and `@types/react-dom`.
- No migrations, no API, no back end, no network calls.
- Nothing else.
