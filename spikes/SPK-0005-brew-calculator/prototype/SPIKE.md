# SPK-0005: Brew calculator (prototype, effort `poc`)

One React + TypeScript component that turns a brewing method and an amount
into grams of coffee and water to pour (or espresso yield).

- `src/brew.ts`: the sums, pure functions (`calculate(method, amount)`).
- `src/BrewCalculator.tsx`: the one component (no props, no network).
- `src/*.test.ts(x)`: unit and component tests (Vitest + Testing Library).
- `index.html` + `src/main.tsx`: one page that mounts the component.
- `scripts/smoke.mjs`: throwaway smoke check (dev server + built bundle in jsdom).

## Install, test, start

Node 20 or newer. From the repo root:

```sh
npm install
npm test            # 44 unit and component tests
npm run build       # typecheck + production build into dist/
npm run dev         # serves the page at http://localhost:5173/
node scripts/smoke.mjs   # needs `npm run build` first; prints what the page shows
```

There is nothing to seed: no back end, no data.

## Try it

Open http://localhost:5173/ after `npm run dev`.

| Method | Input | Expected |
|---|---|---|
| Pour-over | 250 | Coffee 18 g, water to pour 286 g |
| French press | 500 | Coffee 42 g, water to pour 583 g |
| Espresso | 2 (shots) | Coffee 36 g, 72 g in the cup, no water line |
| any | `0`, `-5`, `abc`, empty, `5000`, `250.5` | a message, no numbers |

Sums: dose = drink ÷ (ratio − absorption), water = dose × ratio, rounded to
whole grams at the end. 1 ml of water = 1 g.

## What is faked

Shown on the page too:

- Ratios 1:16 (pour-over) and 1:14 (French press), 2 g water kept per gram
  of coffee, espresso 18 g → 36 g per shot: assumed starting points, not advice.
- Limits 50–1500 ml and 1–4 shots: picked, not asked.
- English only; all text sits in one `messages` object in
  `BrewCalculator.tsx` for a localisation library later.
- Plain HTML, inline styles; no shop design.
- Choosing a method resets the amount to that method's default
  (250 ml, 500 ml, 2 shots).
