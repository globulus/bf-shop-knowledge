# C-3: A changed price is shown, and the total is at today's price

**Holds** (unit tests with mocked APIs, made-up data).

Old order #9: Decaf beans 1kg ×2 at €18.90 (today €19.90), Hand grinder ×1 at
€64.00 (unchanged).

`src/pages/OrderFormPage.test.tsx` › "names a changed price as old → new and totals at today’s prices":

- the status region's price list holds exactly one item:
  "Decaf beans 1kg: €18.90 → €19.90";
- "Hand grinder" is not named in the status region;
- the total reads "Total: €103.80" (2 × 19.90 + 64.00). At the old price it
  would be €101.80.

The display currency comes from the old order (EUR), not the first product
in the list. Prices are compared in whole cents, so 18.9 vs 18.90 is no change.

Unit level: `src/lib/reorder.test.ts` › "names a changed price and leaves an unchanged one alone".
