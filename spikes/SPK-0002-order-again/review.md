# SPK-0002 "Order again": review of the go-2 prototype

Run: RUN-20261214T152940Z-spike-reviewer. Branch `spike/SPK-0002`, changes
`git diff 38105a3...HEAD` (10 files, +2020/−39). Plan:
`spikes/SPK-0002-order-again/plan.md`.

## What I was asked to do

Read the prototype's code (every changed file; none is marked throwaway),
say whether it is right and whether it can be built on, and check the
builder's marks per file. I changed no file and ran nothing: no tests, lint,
build or E2E. What I say about behaviour comes from reading the code and the
tests.

## In short

Close to mergeable. The library (`src/lib/reorder.ts`) and the two pages use
the product's structure, reuse `catalogApi`/`ordersApi`, `errorMessage`,
`cart.ts`, `formatMoney` and the customer helpers, and fake nothing in
product code. Only the services are faked, in the tests. In the code, each
claim C-8 to C-16 is handled the way the plan words it, and a test reads each
one. Two
things are still open:
- a few small UX gaps on the order list (below);
- what the plan already names as not proven: the E2E test was never run, the
  colours were never seen, there is no localization, and no real service has
  been tried.

I found no fault that makes a claim untrue, so there is no high or critical
finding.

## What is wrong

1. **A check's error on the list stays after a later check succeeds** (low).
   `src/pages/OrderListPage.tsx:112-120`: a failed check writes into the
   list's shared `error` (`setError(result.error)`). Nothing clears it when
   the next check starts or ends. Steps: "Order again" on an order that
   answers 404 shows "Order 7 not found". "Order again" on another order of
   which nothing can be ordered then shows "Nothing of order #8 …" in the
   notice, and the stale "Order 7 not found" stays under the toolbar. It
   goes only when the list itself reloads (`setError(null)` at line 57). No
   test covers two checks in a row. Fix: `setError(null)` when a check
   starts (line 108).
2. **The list's left-out list still has the green success look**
   (`src/pages/OrderListPage.tsx:133`, class `notice` for every reorder
   notice). The plan's "what go 1 left open" names the left-out list in the
   green box. C-13 fixes this only on the form, so no claim is broken, but a
   real build would use `notice notice-warning` for the `nothing` notice on
   the list too.
3. **The error at placing is not announced** (`src/pages/OrderFormPage.tsx:235`).
   The C-8 sentence goes into a plain `<p className="error">`, with no live
   region and no focus move. This is the same as on `main` (C-14 says errors
   are "shown as today"), so it is no fault of the spike. But a screen-reader
   user who clicks "Place order" hears only the button's label change back,
   and the real build should decide this.
4. **Small edge cases in `planReorder` / placing** (no finding, for whoever
   takes it over):
   - A product on two old lines at two different old prices: the price
     change kept is from the last line that differs
     (`src/lib/reorder.ts:133-141`).
   - Quantities over 999 added up from several lines are clamped by
     `setQuantity` without a word (`src/lib/reorder.ts:132`,
     `src/lib/cart.ts:10`).
   - A 422 whose `productId` is not in the cart (a service bug) sets nothing
     to 0, and still says "You can place the order again", which gets the
     same 422 again (`src/pages/OrderFormPage.tsx:136-138`).
   - `whyRefused` is not aborted when the form unmounts. It is harmless in
     React 19, but its 10-second lookup keeps running.
   - While the POST is in flight, the quantity inputs stay enabled, as on
     `main`.
5. **Not proven by the code** (as the plan says under "What is faked"):
   - that openapi-fetch hands `signal` on to `fetch`. The tests mock
     `GET` whole, and the `Promise.race` in `withTimeLimit`
     (`src/lib/reorder.ts:215-229`) ends the wait either way;
   - that orders-service's 422 really carries a top-level numeric
     `productId`;
   - the E2E path, which was only type-checked;
   - the warning colours, never seen in a browser or checked for contrast.

## What can be taken over

- **`src/lib/reorder.ts`**: ready apart from localization keys. It gives a
  time limit and a caller abort per request
  (`withTimeLimit`), an `aborted` result that the pages ignore, and a plan
  that keeps the customer and the line order. Every old line ends either in
  the cart or in `leftOut`: product-less lines, `no-quantity` and
  `refused` are all named. All its text is in one place. Missing: a
  localization mechanism. The real build may also want one overall deadline
  for the check: today it can take up to 2 × 10 s, the order and then the
  lookups.
- **`src/pages/OrderFormPage.tsx`**: ready.
  - Keying `OrderForm` by `fromId` cleanly fixes state leaking between
    `?from=` values. It also re-fetches the product list on each change,
    which is acceptable.
  - Busy state, the old customer, row order, "was €…", the notice class,
    focus and the C-8 refusal flow are all present and read correctly.
  - Missing: point 3 above, which needs a decision.
- **`src/pages/OrderListPage.tsx`**: needs work.
  - One check at a time, abort on unmount, focus, the hand-over notice
    dropped from its history entry, and the no-lines sentence are correct.
  - Missing: points 1 and 2.
- **`src/test/api-mock.ts`, `src/lib/reorder.test.ts`, both page tests**:
  - The tests can be taken over. Existing `main` tests changed only in
    import lines, as C-17 allows.
  - `holdBack()` keeps one resolver, so it can answer only the last held
    request. Fine for these tests; worth knowing before reuse.
- **`src/index.css`**: one class, as the plan allows. Needs to be seen in a
  browser and checked for contrast.
- **`e2e/reorder.spec.ts`**: reads correctly against the page's labels and
  texts and `playwright.config.ts`'s `baseURL`, but was never run.
- **`src/api/client.ts`**: ready (one type alias).

## Builder's marks I disagree with

- `src/pages/OrderListPage.tsx`: **needs work** rather than ready, for the
  stale check error (1) and the green left-out notice (2).

All other marks I agree with.

## What I could not do

I could not read the web constitution in the knowledge repo
(`repos/web/constitution.md`): file access outside the workspace was refused.
So I judged conformity from the plan's account of it and from the
surrounding code. I did not run anything, by role.
