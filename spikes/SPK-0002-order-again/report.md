---
verdict: yes      # yes | partly | no | unknown: the answer to the plan's question
---

# SPK-0002 report: Order again (go 2)

Tied to the product. Repo of the spike: `web`. Effort: `feature`.
Sources: `plan.md`, `build.md`, `tests.md`, `review.md`, `files.md`,
`evidence/build/`, `questions.md`, `prototype.patch` (web branch
`spike/SPK-0002`: go 1 `579f03b`, `7e21d48`, `d9707b1`; go 2 `3243e78`,
`cf4f361`, `7f027f7`; fixes `2196159`, `62e4893`; all on `38105a3`). Paths
in code are relative to the `web` repo's root unless named otherwise.

## Answer

Can "Order again" on the web shop be built to the product's standard, safe
when products change before placing, when services are slow or silent, and
when the customer moves between pages? **Yes, with the APIs as they are: no
API change and no new dependency.** Both risks that would have meant "no" were
answered. orders-service's 422 names the refused product (`productId`,
orders-service `api/ApiExceptionHandler.java:27-28`). The web can also put a
10-second limit on each request and abort it (`withTimeLimit` in
`src/lib/reorder.ts`). All 17 claims hold in Vitest tests with mocked APIs:
the builder's 90/90 and the tester's own 17 tests, with lint and build clean.
Nothing ran against real services or in a real browser on the product, and
the E2E test was never run. So the next step is the real work, starting with
that E2E test on a seeded stack.

## What was shown

"Holds" means it was seen in Vitest tests against mocked APIs with made-up
data, by the builder (`build.md`, `evidence/build/`) and by the tester with
other data (`tests.md`). The builder broke rules on purpose and saw its tests
fail: five in go 2, both fixes in run 12 (`build.md`), and C-15
(`evidence/build/C-15-notice-once.md`). The tester could not do this, because
its edits were refused (`tests.md`, "Not checked").

| Claim | Result | What shows it |
|---|---|---|
| C-1 to C-7 (go 1) still hold | holds | 90/90; the tester's own tests for nothing-orderable, the plain form and the `role="status"` region. `evidence/build/C-1-to-C-7-go1-still-hold.md`. C-7 is markup only. |
| C-8 A product refused at placing is named and taken out; the rest can still be placed | holds | Tester: a 422 with `productId` 44 shows "Honey: no longer sold. It was taken out of the order. You can place the order again." The raw text is not shown. Honey goes to 0 and the total drops. The second POST holds the other products only. A 422 without `productId` behaves as on `main`. `evidence/build/C-8-refused-at-placing.md` |
| C-9 Nothing typed is overwritten; nothing is placed before the check ends | holds | `aria-busy="true"`, with inputs and "Place order" disabled while the check runs, then enabled with the plan's quantities, or empty on failure. After review finding F-01, changing `?from=` in place gives a fresh form (`62e4893`). `evidence/build/C-9-no-input-during-check.md`, `C-9-C-12-from-changes-in-place.md` |
| C-10 A silent service leaves no one stuck | holds | Fake timers: nothing changes at 9,999 ms. At 10 s the stuck product is "couldn't be checked", or the old order gives an error, with the inputs and buttons enabled again. `evidence/build/C-10-time-limit.md` |
| C-11 One check at a time; none after leaving | holds | Every "Order again" is disabled during a check. The signal is aborted on unmount, and a late answer navigates nowhere. `evidence/build/C-11-one-check-at-a-time.md` |
| C-12 The new order is for the old order's customer | holds | The form shows the old order's customer and the field can be edited. The POST sends that value and it is remembered. The plain form keeps the remembered ID. Matches answer 5 in `questions.md`. `evidence/build/C-12-old-orders-customer.md` |
| C-13 The filled form is easy to review | holds, in code and class names only | Re-ordered rows come first in the old line order, the "€9.00, was €8.00" text is there, and the class is `notice-warning` when something changed. Nobody saw the look. `evidence/build/C-13-easy-review.md` |
| C-14 Focus goes to the notice | holds | `document.activeElement` is the notice's first line on the form and on the list. The plain form doesn't move focus. `evidence/build/C-14-focus-to-notice.md` |
| C-15 The hand-over notice is shown once | holds | `state` is null after it is shown. After navigating away and back, the list has an empty status region (builder; the tester checked only the first part). `evidence/build/C-15-notice-once.md` |
| C-16 Every old line is accounted for | holds | Lines without `productId`, without a name, without a quantity, and repeated lines all end in the cart or are named. An order with no lines gives "Order #N has no products to order again." Review finding F-02 is fixed (`2196159`). `evidence/build/C-16-every-line-accounted.md`, `C-16-line-without-quantity.md` |
| C-17 Nothing changes for whoever doesn't re-order | holds | `git diff 38105a3` of `main`'s test files shows import lines only. Lint is clean and the build passes, with `e2e/reorder.spec.ts` type-checked. `evidence/build/C-17-nothing-changes.md` |

## What was not

- **No running stack.** No real orders-service or catalog-service was called.
  Two things rest on reading code alone (`review.md`, point 5). One is that
  the 422 body carries `productId` at the top level. `ProblemDetail.setProperty`
  suggests it does, but nobody saw the JSON. The other is that openapi-fetch
  passes `signal` on to `fetch`. If it doesn't, the time limit still ends the
  wait (`Promise.race`), but the request is not cancelled.
- **E2E.** `e2e/reorder.spec.ts` was written and type-checked, never run.
- **The look.** Nobody saw `.notice-warning` in a browser, and nobody checked
  its contrast. No screenshots exist.
- **Screen readers.** Focus and `role="status"` were checked in the DOM.
  Nobody listened with VoiceOver or NVDA. The error at placing (C-8) sits in a
  plain `<p className="error">`, as on `main`, and is not announced
  (`review.md`, point 3).
- **Speed.** Up to 50 lookups per page, twice on the usual path, were not
  measured. One check can take up to 2 × 10 s: the order first, then the
  lookups (`review.md`).
- **Left open on the order list** (`review.md`, `files.md`:
  `OrderListPage.tsx` needs work):
  - a failed check's error stays after a later check succeeds (low);
  - the list's "nothing can be ordered" notice still uses the green success
    class `notice`, not `notice notice-warning`.
- **Small edges**, none breaking a claim (`review.md`, point 4):
  - when one product is on two lines with different old prices, only one old
    price is shown;
  - sums over 999 are capped without a word;
  - a 422 for a product that isn't in the cart still says "place again";
  - the lookup at placing is not aborted when the form unmounts;
  - the inputs stay enabled while the POST runs, as on `main`.
- **Localization.** All new text is hard-coded English, as in the whole web
  shop. It is kept in `src/lib/reorder.ts` and the two pages.
- **Left out by plan:** the mobile app, substitutes for gone products,
  ordering at the old price, and any check that the old order is the
  customer's own (there is no login).

## What it would take

All the parts are in `web`. Nothing changes in orders-service,
catalog-service or mobile, and no dependency is added.

- **Take over as they are** (`files.md`, `review.md`):
  - `src/pages/OrderFormPage.tsx`;
  - `src/api/client.ts`;
  - `src/lib/reorder.test.ts`;
  - both page tests;
  - `src/test/api-mock.ts`, as test helpers (`holdBack()` answers only the
    last held request).
- **Take over with work:**
  - `src/lib/reorder.ts`: add localization keys once there is a mechanism,
    and perhaps one overall deadline for the whole check.
  - `src/pages/OrderListPage.tsx`: clear the error when a check starts, and
    give the "nothing" notice the warning class.
  - `src/index.css`: check `.notice-warning` for contrast in a browser.
  - `e2e/reorder.spec.ts`: run it on the seeded stack. Add cases with
    products that were made inactive, unpriced, re-priced or moved to another
    currency after the order. That needs seed data or staff changes in the
    catalog.
- **First, on a running stack:**
  - see the 422 body with `productId`;
  - see a stuck lookup cancelled in the browser's network panel;
  - time a re-order of an order with many products.
- **Risks left:**
  - The real services may not answer as the mocks do.
  - Lookups on large orders may be slow. If they are, or if the app needs the
    same feature, a re-order endpoint in orders-service is the way out, at the
    cost of an API change.
  - The placing error is not announced.

## What to decide

1. **Write it as a requirement.** Nothing in the PRD covers re-ordering
   (`fit.md`). *Suggestion:* one FR whose acceptance criteria are C-1 to C-16
   and the five answers in `questions.md`.
2. **Should a placing error be announced to screen readers?** Today errors
   are not announced anywhere in the shop. *Suggestion:* yes, for the whole
   form (a live region, or focus moved to the error). Track it as its own
   item, so re-ordering doesn't differ from the rest.
3. **App too?** *Suggestion:* web first, as built. The app comes later, and
   only then should the re-order endpoint be weighed, so both share one rule.
4. **Localization first or after?** *Suggestion:* ship in hard-coded English
   like the rest of the shop. Move the text when a mechanism exists.
