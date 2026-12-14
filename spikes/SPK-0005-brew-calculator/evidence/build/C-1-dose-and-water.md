# C-1: dose and water for pour-over and French press

Sums (`src/brew.ts`): dose = drink ÷ (ratio − absorption); water = dose × ratio;
rounded to whole grams after both sums. Ratio 16 / 14, absorption 2 (assumed).

## Unit tests (`npm test`, 2026-12-14)

```
 Test Files  2 passed (2)
      Tests  44 passed (44)
```

Cases in `src/brew.test.ts`:

| Case | Expected | Got |
|---|---|---|
| Pour-over 250 ml | 18 g coffee, 286 g water | 18 g, 286 g |
| French press 500 ml | 42 g coffee, 583 g water | 42 g, 583 g |
| Pour-over, every ml 50–1500 | water − coffee × 2 = drink ±1 g, water > drink | holds |
| French press, every ml 50–1500 | same | holds |

## Seen on the page (built bundle in jsdom, `node scripts/smoke.mjs`)

| Method | Input | Hand-computed | Shown |
|---|---|---|---|
| Pour-over | 250 | 250÷14 = 17.86 → 18; ×16 = 285.7 → 286 | Coffee: 18 g, Water to pour: 286 g (286 ml) |
| Pour-over | 400 | 400÷14 = 28.57 → 29; ×16 = 457.1 → 457 | Coffee: 29 g, Water to pour: 457 g (457 ml) |
| French press | 500 | 500÷12 = 41.67 → 42; ×14 = 583.3 → 583 | Coffee: 42 g, Water to pour: 583 g (583 ml) |
| French press | 350 | 350÷12 = 29.17 → 29; ×14 = 408.3 → 408 | Coffee: 29 g, Water to pour: 408 g (408 ml) |

Water to pour is never equal to the drink: absorption is counted.

Not done: no real browser was opened in this run (no browser tool); the
page was driven in jsdom. The tester checks it in a browser.
