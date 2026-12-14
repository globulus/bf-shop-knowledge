# SPK-0002 "Order again", go 2: test report

Run RUN-20261214T151752Z-spike-tester, effort `feature`, branch `spike/SPK-0002` at `7f027f7`.

## Claims

Everything ran against mocked APIs (no stack exists). Besides the builder's Vitest suite
(84/84 pass, re-run by me), I wrote Playwright tests of my own, in `spike-tests/` (made-up
shop: customer `cust-b`, products Zebra mug / Alpha tea / Mango jam, orders 50-53). They load
the **built app** (`dist/`) in the real browser and mock both APIs with `page.route`. 12/12 pass.
Real timers were used for the 10 s limits (no fake timers).

| Claim | Result | What I did | What I saw |
|---|---|---|---|
| C-1 to C-7 (go 1) | holds | Re-ran the suite; read the go-1 tests against the wording; in the browser filled order 50 (changed price, price old to new, total at today's price), nothing-orderable order 51 (stays on the list, named), placed the filled form | All green. Left-out and price notices shown; the order placed had customer `cust-b` and 3 lines. Screenshots C-13-filled-review.png, C-15-handed-over-notice.png |
| C-8 refused at placing | holds | Filled from order 50, made Mango jam inactive, answered the first POST with 422 + `productId` 43, clicked again. Also: plain form with a picked product refused; 422 without `productId`; 500; refused product that is the only line, with its reason lookup never answering | Error "Mango jam: no longer sold. It was taken out of the order. You can place the order again."; no raw "is not available"; Mango jam 0, total €35 to €31, Zebra mug 2 / Alpha tea 3 / customer `cust-b` kept; nothing placed on the first click; 2nd POST had only products 42 and 41. Plain form: same. Other errors show `errorMessage` as before. Lookup hanging: after 10 s "Cocoa: can't be ordered at the moment", Place order disabled. C-8-refused-at-placing.png |
| C-9 no input during check | holds | Held back the old order's answer, opened `/orders/new?from=50` | `aria-busy="true"` on the form; every quantity input, Customer ID and Place order disabled, loaded products shown; after the answer enabled, quantities filled. After a timed-out order: enabled, empty. C-9-busy-form.png |
| C-10 time limit | holds | Product 43's lookup never answering; old order 52 never answering, on the form and on the list (real 10 s) | Form busy up to ~10 s, then filled with "Mango jam: couldn't be checked" and the rest in. Order timeout: "Could not load order #52." on the form (inputs enabled, empty) and on the list (button enabled, "Checking order #52…" gone). C-10-lookup-timeout.png, C-10-order-timeout-list.png |
| C-11 one check at a time, none after leaving | holds | List of three rows, order 53's answer held; clicked one row, then left by the nav link and released the answer | All three "Order again" buttons disabled; after leaving, the URL did not change and no form opened. C-11-all-disabled.png. (The abort of the request itself is seen only in the builder's unit test.) |
| C-12 old order's customer | holds | Remembered `cust-a` (by placing a plain order), then `?from=50` (order of `cust-b`) | Form shows `cust-b`, editable; plain form still shows `cust-a`. Placed re-order sent `cust-b` |
| C-13 easy review | holds | Order 50 lines Zebra, Alpha, Mango (Z, A, M by line order); list sorted by name | Rows: Zebra mug, Alpha tea, Mango jam, then Biscuit tin, Cocoa, Honey; "€4.00, was €3.50"; notice amber (`notice-warning`, `rgb(255,243,205)` on text `rgb(34,34,34)`: readable). Phone width 375 px readable. C-13-filled-review.png, C-13-phone-width.png |
| C-14 focus to notice | holds | Filled form; nothing-orderable on the list and via hand-over; plain form | Focus on "Filled in from order #50…" (visible ring) and on "Nothing of order #51 can be ordered any more:"; on the plain form focus stays on `BODY` |
| C-15 notice once | holds | Opened `/orders/new?from=51` (redirect), checked `history.state`, went to `/products`, back, reload | Notice shown once; `history.state.usr` null; after back and after reload no notice |
| C-16 every line accounted for | holds (page and unit level) | Order 51 with an inactive and a missing product: both named. Read the unit tests (line without id, without name, duplicates, each reason) and the code; ran them | Named in the notice. Order with no lines tested only by the builder's Vitest test (keeps list + sentence): passes |
| C-17 nothing changes | holds | `git diff 38105a3` on the existing test files; `npm run lint`; `npm run build` | Existing test files: only import lines and new `describe` blocks added, no existing line changed; no existing e2e spec touched. Lint clean, build clean (type-checks `e2e/reorder.spec.ts`) |
| Answer "Yes" | holds, as far as mocks go | see above | Every case ends in a state a customer can act on with the APIs as they are |

## Beyond the claims

- **Not done: breaking the rules on purpose.** The plan asks the tester to break the rule behind
  C-8, C-9, C-10 once and see a test fail. Editing prototype files was refused in this run, so I
  did not. My browser tests assert exactly those rules, but I did not see them fail. The builder
  reports having done it (12 failing tests); I did not check that.
- Not run: `e2e/reorder.spec.ts` (needs the seeded stack; none available), no screen reader.
- Starting a server from this sandbox did not work (a server started could not be reached by
  Playwright), so my specs serve `dist/` through `page.route`. They run against the production
  build, not a real network.
- Minor (polish): after a product is refused at placing and taken out, the notice above still
  lists its price change ("Mango jam: €3.50 to €4.00") and its row still shows "was €3.50".
  Harmless.
- Builder's own admitted gaps stand: the usual path may wait up to 2 x 10 s; a `?from=` change on
  a mounted form keeps the old notice until the new check ends; an old line with quantity 0 or
  missing lands in neither list.

## How it was run

```
npm test            # 84 passed
npm run lint        # clean
npm run build       # clean (writes dist/, which my specs serve)
npx playwright test -c spike-tests/browser.config.ts   # 12 passed, ~46 s
```

My tests: `spike-tests/reorder-browser.spec.ts`, `spike-tests/browser.config.ts`.
Screenshots: `/Users/gordan/.globuli-bf/spikes/SPK-0002/runs/10-test/screenshots/`.
Nothing was left running; the prototype's source is unchanged (`git status`: only `spike-tests/` is new).
