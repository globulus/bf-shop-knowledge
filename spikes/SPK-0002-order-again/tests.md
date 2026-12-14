# SPK-0002 go 2 — test report (RUN-20261214T152743Z-spike-tester)

Effort `feature`, tied spike, repo `web`, branch `spike/SPK-0002` at `62e4893`.
No stack exists (the plan says so): the claims are proven in Vitest with mocked APIs, so I did the same, with my own tests and my own data.

## Claims

| Claim | Result | What I did | What I saw |
|---|---|---|---|
| C-1..C-7 (go 1) | holds (in mocks) | `npm test` (90/90); my own tests for nothing-orderable on the list (refused products named, focus on notice, stays on the list), the plain form and the `role="status"` region; read the diff of the go-1 test blocks | Own tests pass. Not seen in a browser or against real services. |
| C-8 refused at placing | holds (in mocks) | Own test: order 501 filled, 422 with `productId` 44 (Honey, now inactive), second click | Error "Honey: no longer sold. It was taken out of the order. You can place the order again."; the raw 422 text is not shown; Honey 0, the others and the Customer ID kept; total dropped to €19.90; the 2nd POST had products 41 and 42 only. A 422 without `productId` shows its detail as on `main`. On the plain form a refused picked product (60) is named and zeroed. |
| C-9 nothing overwritten, busy form | holds (in mocks) | Own tests: old order held back, then answered; failed check; `?from=` changed in place (plain → re-order → other order) | While held: `aria-busy="true"`, quantity inputs, Customer ID and "Place order" disabled, loaded products shown. After: enabled, plan quantities. Failed check: enabled, empty. Switching `from` in one router gives a fresh form each time, with no leftover customer or quantities (the go-1 finding is fixed). |
| C-10 time limit | holds (in mocks) | Own tests with fake timers: one product lookup never answers; the old order never answers (form and list) | Nothing changes at 9999 ms; at the limit the stuck product is "Oat milk 1l: couldn't be checked" and the rest is filled. The form shows an error, with inputs enabled and empty, and is not busy. The list shows "Checking order #502…" and then an error, with the buttons enabled. |
| C-11 one check, abort on leave | holds (in mocks) | Own test: list with 4 rows; click one; unmount; answer late | All 4 "Order again" buttons disabled; the request's signal is aborted on unmount; the late answer navigates nowhere. |
| C-12 old order's customer | holds (in mocks) | Own test: remembered `remembered-A`, order of `cust-Q` | Form shows `cust-Q`, the field is editable, the POST sends the edited value and remembers it; the plain form shows `remembered-A`. |
| C-13 easy review | holds (in code and class names only) | Own test: lines Rye, Oat, Honey (by name: Honey, Oat, Rye), Honey 8→9 | Rows: Rye, Oat, Honey, then the other products; "€9.00, was €8.00" on Honey only; `notice-warning` when something changed, plain `notice` when not. The look and contrast were not seen (no screenshot, see below). |
| C-14 focus to notice | holds (in mocks) | Own tests | Focus on "Filled in from order #N…" after filling; on the list on "Nothing of order #502 can be ordered any more:"; the plain form leaves focus on `body`. |
| C-15 hand-over shown once | holds (in mocks) | Own test with a `useLocation` probe: `/orders/new?from=502` | The list shows the notice and `state` becomes null. I did not test a re-render from back/forward on a real history. |
| C-16 every line accounted for | holds | Own unit tests of `planReorder` with other data: 2 lines without `productId` (with and without a name), a repeated product, a line with no quantity, one with quantity 0, an inactive and a missing product, sums over 999; page test for an order with no lines | 7 distinct items = 1 in the cart plus 6 named. A product with a quantity on one line and none on another is kept. The sum is capped at 999. "Order #503 has no products to order again." (the go-1 finding is fixed). |
| C-17 nothing changes for others | holds | `git diff 38105a3` of the existing test files; `npm run lint`; `npm run build` | Only 8 lines were removed from existing test files, all of them import lines. Lint is clean, the build passes (e2e type-checks), 90/90. `e2e/reorder.spec.ts` was not run (no stack). |

Not checked: breaking a rule on purpose to see my own test fail (C-8, C-9, C-10). The plan asks for it. My tools refused me editing prototype files, so I did not do it. The builder reports doing it for its own tests.

No screenshots: nothing runs that shows data (no orders-service or catalog-service), and the plan names the look as faked. I did not mock the network into a browser.

## Beyond the claims

- When the old order is not found (404), the form shows the server's own message (for example "not found") and not "Could not load order #N.". This follows `errorMessage` as on `main`. The fallback text is for a timeout or a network error only. Not a fault.
- `whyRefused` after a 422 does a lookup that can take up to 10 s, during which "Placing…" shows. Fine.

## How it was run

- `npm test`, `npm run lint`, `npm run build` from the repo root.
- My tests: `npx vitest run --config spike-tests/vitest.config.ts`. 17/17 pass; they are in `spike-tests/` of the workspace (`reorder.claims.test.tsx`, uncommitted).
