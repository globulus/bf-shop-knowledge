---
verdict: yes      # yes | partly | no | unknown: the answer to the plan's question
---

# SPK-0002 report: Order again

Tied to the product. Repo of the spike: `web`. Effort: `poc`.
Sources: `plan.md`, `build.md`, `tests.md`, `files.md`, `evidence/build/`,
`prototype.patch` (web branch `spike/SPK-0002`, commits `579f03b`, `7e21d48`,
`d9707b1` on `38105a3`). Paths in code are relative to the `web` repo's root.

## Answer

Can a customer on the web shop start a new order from an old one, with
products and quantities filled in, with gone products and changed prices named,
and the rest still ordered? **Yes, with the APIs as they are.** The web looks
each old line's product up by ID (`GET /api/products/{id}`) and finds, before
placing, every product orders-service would refuse. It leaves those out with a
reason, shows changed prices as old → new, and sends only orderable lines. This
was shown in Vitest tests with mocked APIs and made-up data (46/46 pass); it was
not run against a real orders-service or catalog-service, and the speed of up
to 50 lookups was not measured.

## What was shown

Every claim was seen holding by the builder and again by the tester in
`npm test` (6 files, 46 tests: 21 existing, 25 new), with `npm run lint` and
`npm run build` clean (`build.md`, `tests.md`). "Holds" here means holds in
tests against mocked APIs.

| Claim | Result | What shows it |
|---|---|---|
| C-1 Refused products found before placing and left out; the rest goes through | holds | `OrderFormPage.test.tsx` "fills only the orderable product…": only the one orderable product is filled; the notice names the four others (missing, inactive, no price, other currency); the POST has one line. `evidence/build/C-1-refused-products-left-out.md`. The builder broke the currency rule once and saw this test fail (`build.md`, "Answer"). |
| C-2 Nothing orderable: form doesn't open, the order list says why | holds | `OrderListPage.test.tsx` "stays on the list and names each product…"; the form test for a direct `?from=` URL redirects to `/orders` with the same notice and leaves no form. `evidence/build/C-2-nothing-orderable-stays-on-list.md` |
| C-3 Changed price shown, total at today's price | holds | Notice reads `Decaf beans 1kg: €18.90 → €19.90`; the unchanged product is not named; total €103.80, not €101.80 (`tests.md`). `evidence/build/C-3-price-change-shown.md` |
| C-4 A product outside the form's first 100 is still in the form | holds | The product absent from the list mock gets a row with qty 3 and is POSTed (`tests.md`). `evidence/build/C-4-product-outside-form-list.md` |
| C-5 "Order again" on every row; the filled form survives a reload | holds | Button on `PLACED`, `SHIPPED`, `CANCELLED`; "Cancel" still on `PLACED` only; `/orders/new?from=<id>` opened directly is filled. `evidence/build/C-5-every-row-and-reload.md` |
| C-6 A failing check is told and breaks nothing | holds | Order 404 and rejected request on both pages; a failed product lookup is named "couldn't be checked" and the orderable line kept; no order placed on error. `evidence/build/C-6-check-fails-gracefully.md` |
| C-7 Notices reachable for assistive technology | holds, markup only | `getByRole('status')` finds the region on both pages, empty before the check ends, then with the texts of C-1 to C-3 (`prototype.patch`, `OrderFormPage.tsx` and `OrderListPage.tsx`: `<div role="status">` always rendered). `evidence/build/C-7-status-regions.md` |

## What was not

- **No running stack.** Nothing was sent to a real orders-service or
  catalog-service. Whether the real POST is accepted rests on the mocks
  matching `openapi/` and on `fit.md`'s reading of `OrderService.createOrder`.
  No browser check, no screenshots, no E2E test (`tests.md`).
- **Speed.** Up to 50 parallel product lookups, done twice on the usual path
  (list, then form), were not measured (`plan.md`, "What is faked").
- **Screen readers.** C-7 checks the markup. Nobody listened with VoiceOver or
  NVDA.
- **The race** between the check and "Place order": a product that changes
  after the form loaded still gets orders-service's 422, shown as today.
- **Known poc limits** (`build.md`, "What is left"; `files.md`):
  - quantities typed before the check finishes are replaced by the plan's cart;
  - an old line without `productId` is skipped without a word
    (`prototype.patch`, `src/lib/reorder.ts`, `if (line.productId == null) continue`);
  - the list's hand-over notice comes back when the browser restores history
    state;
  - the form's own product list can still offer a product in another currency,
    which gets a 422 if added by hand (as on `main` today);
  - all new text is hard-coded English; the repo has no localization mechanism.
- **Left out by plan:** the mobile app, substitutes for gone products, ordering
  at the old price, any check that the order is the customer's own (there is no
  login).

## What it would take

- **Parts**, all in `web`, no API change and no new dependency:
  - `src/lib/reorder.ts` (`planReorder`, `leftOutText`, `priceChangeText`,
    `loadReorder`): take over; add localization of its texts, a decision on
    lines without `productId`, and a measured answer on the lookups.
  - `src/pages/OrderListPage.tsx`: take over the "Order again" button, check
    and notice; fix the hand-over notice coming back from history state.
  - `src/pages/OrderFormPage.tsx`: take over the `?from=` fill, merge by ID,
    notice and redirect; keep typed quantities if the check ends late.
  - Tests: `src/lib/reorder.test.ts` and the new `describe` blocks in both page
    tests are marked ready (`files.md`). `src/test/api-mock.ts` data is
    throwaway; its `mockCatalog`/`mockOrders` helpers could stay.
  - E2E tests on the real stack, with seed orders whose products are then made
    inactive, unpriced, re-priced and re-currencied.
- **Localization.** New user-facing text needs the localization mechanism the
  web shop doesn't have yet (the same gap as FR-0002.AC-4, `fit.md`).
- **Risks left:** the speed of up to 100 lookups per re-order; the check/place
  race; the real services behaving as the mocks do. If lookups prove slow, or
  the app needs the same, a re-order endpoint in orders-service (`plan.md`,
  option 4) is the way out, at the price of an API change.

## What to decide

None of the four product questions is open: all were answered
(`questions.md`). For the real work:

1. **Write it as a requirement.** Nothing in the PRD covers re-ordering
   (`fit.md`). *Suggestion:* one FR with the behaviour of claims C-1 to C-6 and
   the answers in `questions.md` as its acceptance criteria.
2. **Should the app get "Order again" too?** The notes say "My orders", which is
   also the app's screen (`fit.md`). *Suggestion:* web first, as built; the app
   later, and then weigh option 4 (a re-order endpoint) so both share one rule.
3. **Localization first or after?** *Suggestion:* ship with the web shop's
   hard-coded English like the rest, and move it with everything else once a
   mechanism exists, unless that mechanism is planned in the same release.
