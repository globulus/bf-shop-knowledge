# SPK-0002 "Order again", go 2: build report

Runs: RUN-20261214T122003Z-spike-builder (stopped by a usage limit after the
code was written), resumed as RUN-20261214T151220Z-spike-builder.
Web branch `spike/SPK-0002`, effort `feature`, tied.

## What I was asked

Build go 2 of the plan on top of the go-1 prototype: claims C-8 to C-17 (the
race at placing, input during the check, time limits, one check at a time and
abort on leaving, the old order's customer, an easier review, focus to the
notice, a notice shown once, every old line accounted for, nothing changed for
the plain pages), with C-1 to C-7 still holding. No API change, no new
dependency.

## Answer to the plan's question

**Yes**, as far as mocked tests can show it. Every case of C-8 to C-16 ends in a
state the customer can act on, with the APIs as they are:

- orders-service's 422 names the refused product (`productId`,
  `ApiExceptionHandler.java:28`), so the web can tell which one it was, look it
  up again for the reason, and take it out (C-8).
- A stuck request can be stopped from the web: openapi-fetch passes `signal`
  to `fetch`, and a race ends the wait regardless (C-10, C-11).

Go 1's option 4 (a re-order endpoint) isn't needed for any of these.

## What I did

Commits on `spike/SPK-0002` (after go 1's `d9707b1`):

| Commit | What it shows |
|---|---|
| `3243e78` feat(reorder): time limit, abort and refusal reasons for the check | `src/lib/reorder.ts`: `REORDER_TIMEOUT_MS`, `withTimeLimit`, the caller's signal, an `aborted` result, named product-less lines, the old order's customer and line order, `lookUpProduct` exported, `refusedProductId`, `whyRefused`, the new texts. `src/test/api-mock.ts`: orders 13 to 16, `refuse()`, `holdBack()`. |
| `cf4f361` feat(order-again): safe review and placing of a re-order | `OrderFormPage.tsx`, `OrderListPage.tsx`, `.notice-warning` in `index.css`. |
| `7f027f7` test(order-again): a test per go-2 claim, and an E2E main path | New `describe` blocks in the three test files; `e2e/reorder.spec.ts`. |

Checks, run last on `7f027f7`:

- `npm test`: 6 files, **84 passed** (46 before go 2, 38 new).
- `npm run lint`: clean.
- `npm run build`: clean (also type-checks `e2e/reorder.spec.ts`).

Each claim's tests are listed in its evidence file, in **`evidence/build/`**:
`C-1-to-C-7-go1-still-hold.md`, `C-8-refused-at-placing.md`,
`C-9-no-input-during-check.md`, `C-10-time-limit.md`,
`C-11-one-check-at-a-time.md`, `C-12-old-orders-customer.md`,
`C-13-easy-review.md`, `C-14-focus-to-notice.md`, `C-15-notice-once.md`,
`C-16-every-line-accounted.md`, `C-17-nothing-changes.md`, and
`C-all-vitest-results.json` (the full Vitest run).

**Rules broken on purpose.** Five rules were broken at once, the suite was run,
then all five were restored (`git diff` afterwards showed no source change):
the quantity inputs' `disabled` (C-9), the timer's abort (C-10), the list's
unmount abort (C-11), the history-state replace (C-15), and taking out the
refused product (C-8). 12 tests failed. Seen failing per rule: C-8 (2), C-9 (1),
C-10 (the 3 `loadReorder` tests and the form's stuck-lookup test), C-11 (the
leaving test, both on the signal and, with that assertion taken out, on the
location: it went to `/orders/new?from=10`, go 1's bug), and C-15 (2).

## build.md content for Globuli

- **Claim → tests**: in each `C-*.md` evidence file.
- **Go-1 tests changed on purpose**: one. In `reorder.test.ts` › loadReorder ›
  "loads the order and each product by ID, then plans", the calls now also
  expect `signal: expect.any(AbortSignal)` (C-10). Go-1 details changed that no
  go-1 test checked (row order, notice class, focus, all buttons disabled,
  `LeftOut.productId` nullable) are listed in `C-1-to-C-7-go1-still-hold.md`.
- **Requests on the usual path**, for an order with n distinct products: on
  the list, 1 order + n lookups; on the form, the same again (plus the form's
  usual product list). That is 2 + 2n, so 12 for 5 products. Counted from the
  code and from two tests (ordersGet 1× and catalogGet 5× in `loadReorder`;
  ordersGet 2× on the list).

## How to run it (tied: the web repo)

From the web worktree's root, Node ≥ 22.12:

```
npm ci
npm test
npm run lint
npm run build
```

No running service is needed for any of these. The E2E test needs the dev-env
stack, seeded (`E2E_BASE_URL=http://localhost:7080 npx playwright test e2e/reorder.spec.ts`,
after `npx playwright install chromium`). I didn't run it.

## Decisions

- **Customer ID disabled while the check runs** too, not only the quantities
  and "Place order". The fill sets it to the old order's customer (C-12), so
  what was typed during the check would otherwise be overwritten (C-9's "holds").
- **A new reason `refused`** ("…: can't be ordered at the moment") for a product
  refused at placing that the catalog shows as fine, or doesn't answer for.
  "couldn't be checked" would be wrong there.
- **The race in `withTimeLimit`**: the signal goes to `fetch`, and the wait
  also ends when a request ignores it. `setTimeout` instead of
  `AbortSignal.timeout`, so the fake timers drive it.
- **`planReorder` keeps its positional arguments** and gets `customerId` as an
  optional 5th, so go 1's unit tests didn't have to change.
- **Rows after the re-ordered ones** stay in the product list's own order
  (catalog-service sorts by name). That is what `main` does; go 1 re-sorted
  them in the browser.
- **Focus on the handed-over notice** too (the customer was sent to the list
  because nothing could be ordered), and on the no-lines sentence.
- **Question 5** has been answered "the old order's customer, editable", which
  is what C-12 assumed, so nothing changed for it.

## What was not done or not shown

- No browser, no screenshot, no contrast check of `.notice-warning`
  (`#fff3cd` / `#e6c463`). No screen reader.
- `e2e/reorder.spec.ts` is written and type-checked, not run: no stack.
- Real timings of the lookups were not measured. The time limit is per request,
  so the usual path may wait up to 2 × 10 s.
- An old line with a missing or 0 quantity would end up in neither list.
  orders-service requires 1..999, so it can't happen with a correct answer, and
  it isn't guarded against.
- When `?from=` changes while the form stays mounted, the previous plan's
  notice stays until the new check ends. This isn't in the plan and isn't
  tested.
- I couldn't read `knowledge-spike-SPK-0002/repos/web/constitution.md` (access
  denied), so I used the copy in `knowledge-main/repos/web/constitution.md`.
