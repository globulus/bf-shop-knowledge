# SPK-0002 plan: Order again (go 2)

Tied to the product. Repo of the spike: `web`. Effort: `feature`.
Go 2 builds on the go-1 prototype: web branch `spike/SPK-0002` (commits
`579f03b`, `7e21d48`, `d9707b1` on `38105a3`, also in `prototype.patch`).
Sources: `notes/reorder.md`, `fit.md`, `research.md`, the answers in
`questions.md`, go 1's `report.md`, `build.md`, `tests.md` and `files.md`,
the web repo's constitution (`repos/web/constitution.md`), the web code on
`main` (`38105a3`) and orders-service on `main`. Paths in code are relative
to each repo's root.

What the answers settle (`questions.md`), unchanged from go 1:

- 1: "Order again" fills the order form. The customer reviews it and clicks
  "Place order". Nothing is placed at once.
- 2: Products that can't be ordered any more are left out and named, each with
  its reason. When nothing can be ordered, the form doesn't open and the order
  list (`/orders`, "My orders" on the web) says so.
- 3: A changed price is shown as old → new. Today's price is charged.
- 4: Every order can be ordered again. The delivery note is not copied.

What go 1 showed (`report.md`): with the APIs as they are, the web finds
before placing every product orders-service would refuse, leaves it out with a
reason, shows changed prices, and sends only orderable lines. Seen in Vitest
tests with mocked APIs (46/46). Its claims C-1 to C-7 hold there.

What go 1 left open, and go 2 takes on (`report.md`, "What was not";
`build.md`, "What is left"; `files.md`):

- the race: a product that becomes unorderable after the form was filled still
  gets orders-service's raw 422 text ("Product 31 is not available",
  orders-service `service/OrderService.java:62-79`,
  `api/ApiExceptionHandler.java:26-28`);
- quantities typed before the check ends are overwritten;
- no time limit: a lookup that never answers leaves "Checking…" for ever;
- the list's check goes on, and may navigate, after the customer left the page;
- the list's hand-over notice comes back when the browser restores history
  state;
- an old line without `productId` is skipped without a word;
- the form opened from an order uses the remembered customer ID, not the old
  order's (see **Assumed** below);
- the review itself: the filled rows are lost among up to 100 products sorted
  by name, the price change is only in the notice, and the left-out list sits
  in the green "success" box (`src/index.css:109-114`).

## Assumed, until answered

- **The new order is for the old order's customer.** The order list can show
  any customer's orders. Its Customer ID filter starts from the remembered ID
  but is not remembered when changed (`src/pages/OrderListPage.tsx:13,73-79`;
  only the form calls `setCustomerId`, `src/pages/OrderFormPage.tsx:46`). So
  after filtering for customer B, "Order again" would today open a form for
  the remembered customer A. Go 2 fills Customer ID with the old order's
  `customerId`, which the customer can still change. Asked again in this run's
  verdict; C-12 changes if the answer differs.

## Question

Can "Order again" on the web shop be built to the product's standard: a
customer can review and place the re-order safely when products change
between the check and placing, when the services are slow or don't answer,
and when they move about the pages, with the form easy to review and the
notices reachable?

- **Yes** looks like this: every case below ends in a state the customer
  understands and can act on. No old line is dropped without a word. Nothing
  the customer typed is overwritten. Nothing is placed that the customer did
  not see. The go-1 behaviour (C-1 to C-7) still holds. The form without
  `?from=` and the list's existing behaviour are as on `main`. Still no API
  change and no new dependency.
- **No** looks like this: one of these cases can't be handled with the APIs
  as they are. For example, a refused product can't be told from the 422, or a
  stuck request can't be stopped from the web. Then the way out is go 1's
  option 4, a re-order endpoint in orders-service (`plan.md` of go 1).

## Claims

Riskiest first. The go-1 claims stay as they were and must keep holding; the
new ones go on from C-8.

**How they are proven.** The product does not run for anyone: web has no QA
stack, and no orders-service or catalog-service runs. The builder proves each
claim with Vitest tests in the `web` repo (`npm test`), with the APIs mocked
as the repo's page tests do (`src/pages/OrderFormPage.test.tsx:8-12`,
`src/test/api-mock.ts`) and made-up data. The tester runs the builder's
suite, reads each test against the claim's "holds" and "fails" wording, and
writes tests of its own for each new claim, with other data than the
builder's (another product, another order, another status, another delay).
It breaks the rule behind at least C-8, C-9 and C-10 once on purpose and sees
its own test fail, then restores it.

- **C-1 to C-7** (go 1, `plan.md` of go 1, `evidence/build/`): refused
  products left out and named, the rest goes through; nothing orderable keeps
  the customer on the list; changed price old → new, total at today's price; a
  product outside the form's first 100 still in the form; "Order again" on
  every row and the form survives a reload; a failing check is told; the
  notices in an always-present `role="status"` region.
  Builder: keeps their tests green. Where go 2 changes a detail on purpose
  (row order, the notice's class, focus), it changes the go-1 test with it
  and lists each change in `build.md`. Tester: runs them and checks that each
  still tests its claim's "holds" wording.
- **C-8. A product refused at placing is named, taken out, and the rest can
  still be placed.** The form is filled from an old order with two orderable
  products. Then "Place order" gets orders-service's 422 with `productId` of
  one of them (`ApiExceptionHandler.java:26-28`: `detail` and `productId`).
  The web looks that product up again by ID for the reason.
  It holds when: no order is placed. The error at the form names the product
  by its name with its reason, in the words of `leftOutText` (for example
  "Decaf beans 1kg: no longer sold"), and says it was taken out and the order
  can be placed again. That product's quantity is 0 and the total drops by its
  amount. The other product, its quantity and the Customer ID are kept. A
  second "Place order" sends the other product only. A 422 without
  `productId`, and any other error, shows `errorMessage` as on `main`. The
  same holds on the form opened without `?from=`, where a product the
  customer picked from the list is refused.
  It fails when: the raw "Product 31 is not available" is all the customer
  sees, an order is placed without a second click, the other product or the
  Customer ID is lost, or the refused product is sent again.
- **C-9. Nothing the customer types is overwritten, and nothing is placed
  before the check ends.** The form is opened at `/orders/new?from=<id>`, with
  the old order's answer held back.
  It holds when: while the check runs, the form is marked busy
  (`aria-busy="true"` on the form), every quantity input and "Place order" are
  disabled, and the products already loaded are shown. Once the check ends,
  the inputs are enabled with the plan's quantities. When the check fails,
  they are enabled, empty, as on `main`.
  It fails when: a quantity can be typed, or "Place order" clicked, while the
  check runs, or the inputs stay disabled after it ended.
- **C-10. A service that doesn't answer leaves no one stuck.** Each request of
  the re-order check (the old order and each product lookup) gets a time
  limit of 10 seconds *(decision: long enough for a slow but working service,
  short enough that a customer still waits; the value lives in one constant)*,
  through the `signal` option openapi-fetch passes on to `fetch`. Tests use
  fake timers.
  It holds when: a product lookup that doesn't answer in time makes that
  product "couldn't be checked", and the rest is filled in as usual. The old
  order not answering in time gives "Could not load order #N." on the list
  (the row's button enabled again) and on the form (the inputs enabled, empty).
  The list says "Checking order #N…" until then.
  It fails when: "Checking order #N…" or the busy form stays after the limit,
  or a late answer still changes the page.
- **C-11. One check at a time on the list, and none after leaving it.** The
  order list with three rows; the old order's answer held back.
  It holds when: while a check runs, every row's "Order again" is disabled,
  not only the clicked one. When the customer leaves the page before the check
  ends (the page unmounts), the check's requests are aborted, and nothing
  navigates or shows a notice when they would have answered.
  It fails when: a second check can start, or a check that ends after leaving
  navigates to the form.
- **C-12. The new order is for the old order's customer** (*assumed*, see
  above). The remembered customer ID is `A`; the old order's `customerId` is
  `B`.
  It holds when: the form opened from that order shows `B` in Customer ID, the
  field can still be changed, and "Place order" sends `B` (and remembers it,
  as the form does today). Opened without `?from=`, the form shows `A` as on
  `main`.
  It fails when: the form shows or sends `A` for a re-order of `B`'s order.
- **C-13. The filled form is easy to review.** An old order with three
  orderable products in the order Z, A, M (by name), one with a changed price,
  and a form product list of other products.
  It holds when: the table shows the re-ordered products first, in the old
  order's line order (Z, A, M), then the other products by name, as on `main`.
  The row of the changed product shows today's price and, next to it, the old
  one ("€19.90, was €18.90"). The notice for left-out products and price
  changes has the warning look (`notice notice-warning`, a new class in
  `src/index.css`), not the green success look; "Filled in from order #N"
  alone, with nothing left out or changed, keeps the green `notice`.
  It fails when: a re-ordered product is not among the first rows, the row of
  a changed price has no old price, or the left-out list is green.
- **C-14. The customer is taken to the notice.** research.md 5: a live region
  already filled when the page opens is often not announced; static text with
  focus moved to it is safer.
  It holds when: after the form is filled, keyboard focus is on the notice's
  first line ("Filled in from order #N…", `tabIndex={-1}`). On the list, when
  nothing can be ordered, focus moves to the notice's first line ("Nothing of
  order #N can be ordered any more:"). Focus does not move when the form is
  opened without `?from=`, or on an error (the error is shown as today).
  It fails when: `document.activeElement` is not that line after the check
  ends, or focus moves on the plain form.
- **C-15. The list's hand-over notice is shown once.** The form opened at a
  URL for an order of which nothing can be ordered sends the customer to
  `/orders` with the notice in route state (go 1).
  It holds when: the list shows the notice and then replaces its own history
  entry with the same URL and no state. A test probe of `useLocation` sees
  `state` null after the first render, and a list rendered again on that
  entry (as back/forward or a reload would) shows no notice.
  It fails when: the state is still there after the notice is shown.
- **C-16. Every old line is accounted for.** Unit tests of `planReorder` with
  an old order that has a line without `productId`, a line without
  `productName`, two lines of one product, and a line of each left-out
  reason; and a page test with an old order of no lines.
  It holds when: each line is either in the cart or named in the notice. A
  line without `productId` is named ("Product without a number in the old
  order: couldn't be checked", or by its `productName` when it has one)
  *(decision: orders-service stores `product_id` as `nullable = false`,
  `domain/OrderLine.java:34-35`, so this only guards against a bad answer;
  naming is cheaper than explaining a silent drop)*. An order with no lines
  keeps the customer on the list with "Order #N has no products to order
  again."
  It fails when: the number of cart products plus named lines is less than
  the number of distinct products and product-less lines of the old order.
- **C-17. Nothing changes for whoever doesn't re-order.** The existing tests
  of `main` (`src/pages/OrderFormPage.test.tsx`, `OrderListPage.test.tsx`,
  `ProductListPage.test.tsx`, `src/lib/*.test.ts`) and `e2e/*.spec.ts` stay
  unchanged.
  It holds when: they all pass unchanged (`git diff 38105a3 -- <those files>`
  shows only the go-1 `describe` blocks and import lines added, no existing
  line changed), and `npm run lint` and `npm run build` are clean. The new
  `e2e/reorder.spec.ts` type-checks in `npm run build` (`tsconfig.node.json`
  covers `e2e/`).
  It fails when: an existing test had to change, or lint or build fail.
  Tester: runs the same, and reads the diff of those files.

## What is built

On top of the go-1 prototype, on web branch `spike/SPK-0002`, in the
product's own structure (`repos/web/constitution.md`, "Layout",
"Conventions"), so it can become the start of the real work. In order:

1. **`src/lib/reorder.ts` and `src/lib/reorder.test.ts`** (C-10, C-16, C-8).
   - A time limit for each request of `loadReorder`
     (`REORDER_TIMEOUT_MS = 10_000`), and an optional `AbortSignal` from the
     caller, combined into one `AbortController` per request with a
     `setTimeout`, so fake timers drive it in the tests (`AbortSignal.timeout`
     may not follow them under jsdom; the builder picks what its tests can
     drive). A timed-out lookup is `unchecked`; a
     timed-out or aborted old-order request is an error with the existing
     fallback text. An abort by the caller returns a result the pages ignore.
   - `planReorder` names a line without `productId` instead of skipping it,
     and keeps the old order's `customerId` and its line order in the plan.
   - `lookUpProduct` exported (or a `whyRefused(productId, name, currency)`
     built on it) for C-8, so the reason at placing reads like the reason at
     the check.
   - Texts for the new cases next to `leftOutText`, so all re-order text is in
     one file for a later localization mechanism.
   - Unit tests for each of these.
2. **`src/pages/OrderFormPage.tsx` and its test** (C-8, C-9, C-10, C-12,
   C-13, C-14).
   - While the check runs: `aria-busy` on the form, inputs and "Place order"
     disabled.
   - On fill: Customer ID from the plan; rows ordered re-ordered first, in
     the old order's line order, then the rest by name; "was €…" next to a
     changed price; notice class by content; focus to the notice's first line.
   - On a 422 with `productId` at placing: look the product up, set its
     quantity to 0, show the reason in the existing `<p className="error">`
     under the button. Other errors as on `main`.
   - The effect's cleanup aborts the check's requests.
3. **`src/pages/OrderListPage.tsx` and its test** (C-10, C-11, C-14, C-15,
   C-16).
   - All "Order again" buttons disabled while one check runs.
   - An `AbortController` per check, aborted on unmount; nothing happens after
     an abort.
   - Focus to the notice's first line when nothing can be ordered.
   - After showing a handed-over notice, `navigate(<same path and search>,
     { replace: true, state: null })`.
   - The sentence for an order without lines.
4. **`src/index.css`** (C-13): one class, `.notice-warning`, using the
   stylesheet's own colours and the `.notice` box (for example a light amber
   background and border, as `.status-PLACED` uses `#fff3cd`).
5. **`src/test/api-mock.ts`** (all): more sample orders and products as the
   tests need, a helper for a 422 with `productId`, and a helper for a held-back
   answer. `sampleProducts` stays unchanged.
6. **`e2e/reorder.spec.ts`** (C-17, and the real work later): a Playwright
   test of the main path on the seeded stack, in the style of
   `e2e/orders.spec.ts`: place an order for a unique customer, click "Order
   again" on its row, see the form filled with the same quantity and that
   customer, place it, see "Order #N placed.". Written and type-checked, not
   run (no stack).
7. **`build.md` content for Globuli**: for each claim the test that shows it;
   each go-1 test changed on purpose and why; the number of requests one
   re-order makes on the usual path (one old-order request and one lookup per
   distinct product on each of the two pages), counted from the mocks.

Reused from the product: `catalogApi`, `ordersApi`, `errorMessage` and the
type aliases of `src/api/client.ts`; `src/lib/cart.ts`; `formatMoney`;
`getCustomerId`/`setCustomerId`; the classes `notice`, `error`, `toolbar` of
`src/index.css`. From go 1: everything in `prototype.patch`.

Stack: React 19, TypeScript, React Router 7, openapi-fetch 0.17, Vitest 4
with jsdom and React Testing Library, Playwright 1.63, all already in
`package.json`. `npm run lint`, `npm test` and `npm run build` must pass at
the end.

## What is faked

- **No running services.** All orders, products, prices and the 422 are made
  up in mocks shaped after `openapi/` and orders-service's
  `ApiExceptionHandler`. Whether the real services answer so is not checked.
- **Time.** The 10-second limit and the slow answers are fake timers and
  held-back promises. How long up to 50 real lookups take, twice on the usual
  path, is still not measured. The request count is the only number.
- **The look.** C-13 checks the order of rows, the texts and the class names.
  Nobody sees the page: no browser, no screenshot. The warning colours are
  not checked for contrast.
- **Screen readers.** C-14 checks where focus goes; C-7 the live regions'
  markup. Nobody listens with VoiceOver or NVDA.
- **E2E.** `e2e/reorder.spec.ts` is written and type-checked, not run. The
  cases with gone, re-priced and re-currencied products need staff changes in
  the catalog database (`fit.md`) and stay with the mocked tests.
- **Localization.** New text is hard-coded English, like the whole web shop
  (`repos/web/constitution.md`, "User-facing text"); it is kept in
  `src/lib/reorder.ts` and the two pages so a later mechanism finds it.
- **Left out:** the mobile app's "My orders"; substitutes for gone products;
  ordering at the old price; any login or check that the old order is the
  customer's own (there is no login, `fit.md`); a re-order endpoint in
  orders-service.

## Allowed

- Changing the go-1 prototype's files: `src/lib/reorder.ts`,
  `src/lib/reorder.test.ts`, `src/pages/OrderFormPage.tsx`,
  `src/pages/OrderListPage.tsx`, `src/test/api-mock.ts`, and the go-1
  `describe` blocks of `src/pages/OrderFormPage.test.tsx` and
  `src/pages/OrderListPage.test.tsx`.
- Adding new `describe` blocks to those two test files.
- Adding the class `.notice-warning` to `src/index.css`. No other change to
  it.
- Adding `e2e/reorder.spec.ts`.
- Adding a type alias to `src/api/client.ts` if one is needed.

Not allowed: adding or upgrading a dependency; any change to `openapi/`,
`src/api/generated/` or `package-lock.json`; any change in orders-service,
catalog-service or mobile; any change to CI, build or deployment files or
configs; changing `src/lib/customer.ts` or its localStorage key; changing an
existing test of `main` (in `src/` or `e2e/`) or the `data-testid`s,
`aria-label`s, labels, button names and texts those tests use ("Place order",
"Cancel", "Customer ID", "Order #N placed.", "Quantity of …").
