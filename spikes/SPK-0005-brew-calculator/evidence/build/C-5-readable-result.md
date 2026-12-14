# C-5: a home brewer can follow the result

The result is a list of labelled instructions in whole grams, with a hint
line each. Text from the page (`node scripts/smoke.mjs`):

**Pour-over, 250 ml**
- **Coffee: 18 g** — Weigh the ground coffee.
- **Water to pour: 286 g (286 ml)** — The grounds keep some water, so you pour a little more than you drink.

**French press, 500 ml**
- **Coffee: 42 g** — Weigh the ground coffee.
- **Water to pour: 583 g (583 ml)** — The grounds keep some water, so you pour a little more than you drink.

**Espresso, 2 shots**
- **Coffee: 36 g** — Weigh the ground coffee.
- **In the cup: 72 g of espresso** — Stop the shot when the cup weighs this much.

Under the result the page says: "Prototype: the ratios (1:16 pour-over, 1:14
French press, 18 g → 36 g per espresso shot) are assumed starting points,
not advice."

Component test: pour-over 250 ml shows "Coffee: 18 g" and
"Water to pour: 286 g (286 ml)", and no decimal in the result.

Not done: no screenshots; there was no browser in this run. The tester takes
one per method.
