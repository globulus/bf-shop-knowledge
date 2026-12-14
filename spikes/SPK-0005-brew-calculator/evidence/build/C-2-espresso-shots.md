# C-2: espresso by shots

Espresso takes shots (1–4), 18 g coffee in and 36 g out per shot (assumed,
question 1 answered "number of shots").

## Unit tests (`src/brew.test.ts`)

| Case | Expected | Got |
|---|---|---|
| 1 shot | 18 g coffee, 36 g yield | 18 g, 36 g |
| 2 shots | 36 g coffee, 72 g yield | 36 g, 72 g |
| 2 shots | no `waterG` in the result | none |
| 250 | refused (`tooLarge`) | refused |

Component test (`src/BrewCalculator.test.tsx`): choosing Espresso changes the
label from "(ml)" to "How many shots? (1–4)"; 2 shots shows "Coffee: 36 g" and
"In the cup: 72 g of espresso" and no text matching "water".

## Seen on the page (`node scripts/smoke.mjs`)

| Input | Label | Shown |
|---|---|---|
| 1 | How many shots? (1–4) | Coffee: 18 g — In the cup: 36 g of espresso |
| 2 | How many shots? (1–4) | Coffee: 36 g — In the cup: 72 g of espresso |
| 4 | How many shots? (1–4) | Coffee: 72 g — In the cup: 144 g of espresso |
| 250 | How many shots? (1–4) | Type at most 4 shots. |

No water-to-pour line for espresso.
