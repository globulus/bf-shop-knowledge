# SPK-0002 plan: Order again

Tied to the product. Repo of the spike: `web`. Effort: `poc`.
Sources: `notes/reorder.md`, `fit.md`, `research.md`, the web repo's
constitution (`repos/web/constitution.md`) and the web code on `main`.
There is no `questions.md` yet, so no answers to plan on. Where this plan
rests on an assumption, it says so and the question is in the run's verdict.
Paths in the code are relative to the `web` repo's root.

## Question

Can a customer on the web shop start a new order from an old one, with its
products and quantities filled in, so that products no longer for sale and
changed prices are named clearly, and the order still goes through with the
rest?

- **Yes** looks like this: from a row in the order list, "Order again" opens
  the order form filled with the old order's products and quantities. Products
  that can't be ordered any more are left out and named, each with its reason.
  Products whose price changed show the old and the new price. "Place order"
  sends only orderable lines, so orders-service has nothing to refuse
  (`fit.md`, "What has to be true" 2). All of this with the APIs as they are.
- **No** looks like this: the web can't tell, before placing, which products
  orders-service will refuse. Or it can't show a product of the old order in
  the form. Or it needs an API change to do either.

## Claims

Riskiest first. Each is proven by a Vitest test in the `web` repo, run with
`npm test`, with the APIs mocked as the repo's page tests already do
(`src/pages/OrderFormPage.test.tsx:8-12`, `src/test/api-mock.ts`). The data is
made up. The product's stack does not run.

- **C-1. Products that can't be ordered are found before placing and left
  out, and the rest still goes through.** An old order has five lines: one
  orderable product, and one for each way orders-service refuses a product
  (`fit.md`, "What exists": catalog 404, inactive, no current price, another
  currency). The test opens the form from that order.
  It holds when: only the orderable product has a quantity filled in. The
  notice names each of the four others by its name in the old order, with its
  reason. "Place order" sends one line, for the orderable product only.
  It fails when: a refused product is in the cart or the request, or one of
  the four is not named.
- **C-2. A changed price is shown, and the total is at today's price.** An old
  order has a product that cost 18.90 and now costs 19.90, and one whose price
  did not change.
  It holds when: the notice names the changed product with both prices
  (`€18.90 → €19.90`), does not name the unchanged one, and the form's total
  is the sum at today's prices.
  It fails when: the old price is used anywhere in the total, or the unchanged
  product is listed as changed.
- **C-3. A product of the old order is in the form even when the form's own
  product list doesn't have it.** The form lists the first 100 active, priced
  products by name (`src/pages/OrderFormPage.tsx:19`). The test's product
  list mock does not contain the re-ordered product; the by-ID lookup returns
  it as active and priced.
  It holds when: the form shows a row for it, with the old quantity, and
  "Place order" sends it.
  It fails when: the product has no row, or it is missing from the request.
- **C-4. "Order again" is reachable from the order list, and the filled form
  survives a reload.** The order list's test clicks "Order again" on a row.
  The form's test opens `/orders/new?from=<id>` directly, the way a reload
  would.
  It holds when: the click goes to `/orders/new?from=<that order's id>`, and
  the form opened at that URL is filled.
  It fails when: the button is missing, or the form opened at the URL is empty.
- **C-5. When re-ordering can't work, the customer is told and the form is
  still usable.** Three tests: the old order can't be loaded (404 from
  orders-service, and a rejected request); a product lookup fails with a
  network error; every product of the old order is unorderable.
  It holds when: the first case shows an error and an empty form that can still
  be filled by hand; the second names the product as "couldn't be checked" and
  leaves it out; the third names all of them and "Place order" is disabled.
  It fails when: the page shows nothing, throws, or places an order.
- **C-6. The notice is reachable for assistive technology.** The form's test
  looks the notice up by role.
  It holds when: the notice is found by `getByRole('status')`, holds the texts
  of C-1 and C-2, and the region is in the page, empty, before the old order
  has loaded (`research.md` 5: a live region injected with its text is often
  not announced).
  It fails when: the notice has no role, or the region appears only together
  with its text.

## Options

Given for the record; `poc` tries the one chosen.

1. **Check in the web, before the form is shown** (chosen). The form loads the
   old order (`GET /api/v1/orders/{id}`), then each of its products by ID
   (`GET /api/products/{id}`, which also answers for inactive products,
   `fit.md`). It sorts each line into orderable, changed price or left out.
   Costs: one request per line, at most 50 (`openapi/orders.json:212`). Risks:
   a product can still change between the check and "Place order"; then
   orders-service refuses with a 422, which the form already shows
   (`OrderFormPage.tsx:51-53`). No API change.
2. **Send everything and handle the 422.** Fill the form with all lines and,
   when orders-service refuses one, drop it and try again. Costs little, but
   the customer learns one bad product per attempt, and a price change is
   never shown. Rejected.
3. **A re-order endpoint in orders-service** that checks and answers per line.
   One request, one place for the rule. Needs an API change and work in
   another repo. Worth it only if the web check proves too slow or the app
   needs the same. Not tried.

## What is built

In the `web` repo, in its own structure (`repos/web/constitution.md`,
"Layout" and "Conventions"), so the work can be taken over. In order:

1. **`src/lib/reorder.ts` and `src/lib/reorder.test.ts`** (C-1, C-2, C-5).
   A pure function that takes the old order's lines, the old order's
   currency, and per product the lookup result (the product, "not found", or
   "couldn't be checked"). It returns the cart to start with, the products to
   add to the form's list, the lines left out with their reason (`missing`,
   `inactive`, `no-price`, `other-currency`, `unchecked`), and the price
   changes (old and new amount). Builds on `setQuantity` from
   `src/lib/cart.ts` so quantities stay in 1..999 and one per product. A
   product sold today in another currency than the old order's is left out:
   orders-service refuses mixed currencies (`fit.md`). Unit tests cover each
   reason, an unchanged price, a changed price, and an old order with the same
   product on two lines (quantities added up, since the cart is keyed by
   product).
2. **`src/pages/OrderFormPage.tsx` and its test** (C-1, C-2, C-3, C-5, C-6).
   Reads `from` from the query string (`useSearchParams`, as
   `OrderListPage.tsx:11` does; query string, not route state, because it
   survives a reload, `research.md` 4). Loads the old order and its products
   in an effect with the repo's `cancelled` guard. Merges the re-ordered
   products into the form's product list by ID. Starts the cart from the
   function above. Shows the notice in a region with `role="status"` that is
   always rendered, above the table. The rest of the form works as today. The
   existing tests stay as they are and keep passing.
3. **`src/pages/OrderListPage.tsx` and its test** (C-4). An "Order again"
   button in each row's last cell, for every status (assumption, see
   questions), that navigates to `/orders/new?from=<id>`. The existing
   "Cancel" button and its tests are unchanged.
4. **`src/test/api-mock.ts`** may get more sample products and a sample old
   order, if the tests need them. `sampleProducts` keeps its three products
   unchanged, as the existing tests rely on them.

Reused from the product: `catalogApi` and `ordersApi`, the `Product` and
`Order` types and `errorMessage` from `src/api/client.ts`; `Cart`,
`setQuantity`, `toOrderLines` and `cartTotal` from `src/lib/cart.ts`;
`formatMoney` from `src/lib/money.ts`; the CSS classes `notice` and `error`
from `src/index.css`.

Stack: React 19, TypeScript, React Router 7, Vitest 4 with jsdom and React
Testing Library, all already in `package.json`. `npm run lint`, `npm test`
and `npm run build` must pass at the end.

## What is faked

- **All data.** Orders, products and prices are made up in the tests' mocks.
  Nothing is checked against a running orders-service or catalog-service.
- **The race between check and placing.** A product that goes inactive or
  changes price after the form loaded is not handled beyond what the form
  does today: orders-service's 422 `detail` is shown.
- **Speed.** Up to 50 product lookups at once are assumed fast enough
  (`fit.md`, assumption 6). Not measured: that needs the running stack.
- **Screen readers.** C-6 checks the markup only. Nobody listens to it with
  VoiceOver or NVDA.
- **Localization.** New text is hard-coded English like the rest of the web
  shop. There is no localization mechanism in the repo
  (`repos/web/constitution.md`, "User-facing text"). Real work needs one.
- **The delivery note** is not copied into the new order (`fit.md`,
  assumption 9). The order form on web `main` has no note field yet; if it
  has one when this is built, it stays empty.
- **Left out:** the mobile app's "My orders"; substitutes for a product that
  is gone (the catalog has no data for it, `fit.md`); ordering at the old
  price; any login or check that the order is the customer's own (there is
  no login, `fit.md`, "Roles"); E2E tests, which need the running stack.

## Allowed

- Changing and adding the files under **What is built**, and nothing else.
- Adding a type alias to `src/api/client.ts` if a schema type is needed that
  has none yet.

Not allowed: adding or upgrading a dependency, any change to `openapi/` or
`src/api/generated/`, any change in orders-service, catalog-service or mobile,
any change to CI, build or deployment files, and changing an existing test or
the `data-testid`s, `aria-label`s and button names the E2E tests use.
