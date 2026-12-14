# C-13. The filled form is easy to review

Holds for row order, texts and class names, in Vitest (commit `7f027f7`).
Nobody saw the page: no browser, no screenshot, no contrast check.

- Rows: the re-ordered products first in the old order's line order, then the
  form's own products in the list's order (by name, from catalog-service), as on
  `main`. Go 1 sorted all rows by name.
- The changed price's cell: "€19.90, was €18.90" (`oldPriceText`).
- Notice: `notice notice-warning` when something is left out or a price changed;
  `notice` alone otherwise. `.notice-warning` in `src/index.css`:
  `background: #fff3cd` (the stylesheet's `.status-PLACED` amber) and
  `border-color: #e6c463` (a darker amber added for the border; not checked for
  contrast).

| Test (`OrderFormPage.test.tsx` › C-13) | What it shows |
|---|---|
| lists the re-ordered products first in the old order's line order, then the rest by name | Order #13 (Hand grinder, Cupping spoon, Decaf; by name that's last, first, middle): rows are Hand grinder, Cupping spoon, Decaf beans 1kg, Espresso beans 1kg. |
| shows the old price next to today's in the row of a changed price, and only there | Decaf cell exactly "€19.90, was €18.90"; Cupping spoon cell exactly "€7.50". |
| has the warning look for a price change or a left-out product, the plain one otherwise | #13 (price change) and #7 (left out) → `notice notice-warning`; #10 (nothing) → `notice`. |
