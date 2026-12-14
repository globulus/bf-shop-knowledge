# SPK-0002 "Order again": build report

Run `RUN-20261214T115933Z-spike-builder`, effort `poc`, tied to `web`,
branch `spike/SPK-0002` (commits `579f03b`, `7e21d48`, `d9707b1` on top of `38105a3`).

## Asked

Build the plan's prototype in the web repo: `src/lib/reorder.ts`, "Order again"
on the order list, the order form filled from `?from=<id>`, and Vitest tests
proving claims C-1 to C-7 with the APIs mocked.

## Answer to the spike's question

**Yes, with the APIs as they are.** All seven claims hold in the tests. The web
can tell before placing which products orders-service would refuse
(`GET /api/products/{id}` per line, which also answers for inactive products),
leave them out with their reason, show changed prices, show products outside
the form's first 100, and send only orderable lines. No API change, no new
dependency.

| Claim | Holds? | Evidence (Globuli copies it to `evidence/build/`) |
|---|---|---|
| C-1 refused products left out, rest goes through | yes (tests) | `evidence/build/C-1-refused-products-left-out.md` |
| C-2 nothing orderable: stay on list, say why | yes (tests) | `evidence/build/C-2-nothing-orderable-stays-on-list.md` |
| C-3 changed price shown, total at today's price | yes (tests) | `evidence/build/C-3-price-change-shown.md` |
| C-4 product outside the form's list | yes (tests) | `evidence/build/C-4-product-outside-form-list.md` |
| C-5 button on every row; URL survives reload | yes (tests) | `evidence/build/C-5-every-row-and-reload.md` |
| C-6 failing check handled | yes (tests) | `evidence/build/C-6-check-fails-gracefully.md` |
| C-7 notices in `role="status"` present before text | yes, markup only | `evidence/build/C-7-status-regions.md` |

"Holds" means: seen passing in `npm test` against mocked APIs and made-up data,
as the plan sets out. I also broke the currency rule on purpose once and saw the
C-1 test fail, then restored it (never committed).

## How to run it

From the web repo root, on `spike/SPK-0002`:

```
npm ci
npm test            # 6 files, 46 tests, all pass (21 existing + 25 new)
npm run lint        # clean
npm run build       # tsc -b && vite build, clean
```

One file or test: `npm test -- src/pages/OrderFormPage.test.tsx -t "fills only the orderable product"`.
To click through it in a browser you need the dev-env stack with seeded orders
(`npm run dev`, port 5173, with orders-service and catalog-service behind the
Vite proxy). I did not do that; the plan has the stack not running.

## What was built

- `src/lib/reorder.ts`: `planReorder` (pure), `hasOrderableLines`,
  `leftOutText`, `priceChangeText`, `loadReorder` (the one place calling both
  APIs; product lookups in parallel; only a 404 means "missing", any other
  failure is "couldn't be checked"), and the `NothingOrderableState` route-state
  type. Prices are compared in whole cents. Duplicate lines are summed via
  `setQuantity`; a product left out is named once.
- `src/pages/OrderListPage.tsx`: "Order again" in every row's last cell after
  "Cancel"; runs `loadReorder`, disables that row's button and says
  "Checking order #N…" while it runs; navigates to `/orders/new?from=<id>` or
  shows "Nothing of order #N can be ordered any more:" with one line per product;
  load errors go to the existing `<p className="error">`. Reads the form's
  hand-over from route state.
- `src/pages/OrderFormPage.tsx`: reads `from`; runs `loadReorder` in an effect
  with the `cancelled` guard; merges the plan's products into the list by ID,
  sorted by name; starts the cart from the plan; currency from the old order;
  always-present status region with "Filled in from order #N…", the left-out
  list and the price changes; with nothing orderable navigates to `/orders`
  (`replace`, route state); with a load error shows it above an empty form.
- `src/api/client.ts`: type alias `OrderLine` (allowed by the plan).
- `src/test/api-mock.ts`: `sampleCatalog`, `sampleOrders`, `mockCatalog`,
  `mockOrders`. `sampleProducts` unchanged.
- Tests: `src/lib/reorder.test.ts` (new, 10), 7 new in
  `OrderListPage.test.tsx`, 8 new in `OrderFormPage.test.tsx`, each in its own
  `describe` block. Existing tests are untouched (only import lines were extended).

## Decisions

- `NothingOrderableState` lives in `src/lib/reorder.ts`, not the form page, so
  page files keep a single (default) export and both pages share the type.
- The form's status region stays empty while it checks (no "Checking…" there),
  so C-7's "empty before the check has finished" holds literally for the form;
  the list does say "Checking order #N…" as the plan asks.
- The region gets the `notice` class only when it has content, so no empty
  green box shows; `index.css` was not changed (not in the plan).
- A product lookup that fails with a non-404 status is "couldn't be checked",
  not "no longer in the shop": a 500 is not evidence the product is gone.

## What is left / not checked

- Nothing against a running orders-service or catalog-service: whether the sent
  request is really accepted, and how fast up to 50 parallel lookups (twice on
  the usual path) are. Checking that needs the dev-env stack with seed orders
  whose products are then made inactive, unpriced, re-priced or re-currencied.
- Screen readers not tried (C-7 is markup only).
- Known poc limits, for whoever takes it over: if the customer types quantities
  before the re-order check finishes, the plan's cart replaces them; the race
  between the check and "Place order" is left to the existing 422 message; a
  line with no `productId` is skipped silently; the list's hand-over notice
  comes back if the browser restores history state; new text is hard-coded
  English (no localization mechanism in the repo).
- The form's own list can still hold products in other currencies than the
  re-ordered order; adding one by hand would get a 422 (as on `main` today).
