# SPK-0002 plan: Order again

Tied to the product. Repo of the spike: `web`. Effort: `poc`.
Sources: `notes/reorder.md`, `fit.md`, `research.md`, the answers in
`questions.md` (all four answered 2026-12-14), the web repo's constitution
(`repos/web/constitution.md`) and the web code on `main` (`38105a3`).
Paths in the code are relative to the `web` repo's root.

What the answers settle (`questions.md`):

- 1: "Order again" fills the order form. The customer reviews it and clicks
  "Place order". Nothing is placed at once.
- 2: Products that can't be ordered any more are left out and named, each with
  its reason. "If nothing of the old order can be ordered any more, don't open
  the form: say so on the My orders page instead." The web's "My orders" page
  is the order list, `/orders` (`src/pages/OrderListPage.tsx`, titled
  "Orders").
- 3: A changed price is shown as old → new. The order is charged at today's
  price.
- 4: Every order can be ordered again, whatever its status. The delivery note
  is not copied.

## Question

Can a customer on the web shop start a new order from an old one, with its
products and quantities filled in, so that products no longer for sale and
changed prices are named clearly, and the order still goes through with the
rest?

- **Yes** looks like this: "Order again" on a row of the order list checks the
  old order's products. If at least one can be ordered, it opens the order
  form filled with the orderable products and their quantities. Products left
  out are named, each with its reason. Changed prices show the old and the new
  price. "Place order" sends only orderable lines, so orders-service has
  nothing to refuse (`fit.md`, "What has to be true" 2). If none can be
  ordered, the customer stays on the order list and is told why, product by
  product. All of this with the APIs as they are.
- **No** looks like this: the web can't tell, before placing, which products
  orders-service will refuse. Or it can't show a product of the old order in
  the form. Or it needs an API change to do either.

## Claims

Riskiest first. Each is proven by Vitest tests in the `web` repo, run with
`npm test`, with the APIs mocked as the repo's page tests already do
(`src/pages/OrderFormPage.test.tsx:8-12`, `src/test/api-mock.ts`). The data is
made up. The product's stack does not run.

- **C-1. Products that can't be ordered are found before placing and left
  out, and the rest still goes through.** An old order has five lines: one
  orderable product, and one for each way orders-service refuses a product
  (`fit.md`, "What exists": catalog 404, inactive, no current price, another
  currency). The test opens the form from that order.
  It holds when: only the orderable product has a quantity filled in. The
  notice names each of the other four by its name in the old order, with its
  reason. "Place order" sends one line, for the orderable product only.
  It fails when: a refused product is in the cart or the request, or one of
  the four is not named.
- **C-2. When nothing can be ordered, the form doesn't open and the order list
  says why** (answer 2). An old order has three lines, none orderable. The
  order list's test clicks "Order again" on its row.
  It holds when: the page stays on the order list (no navigation to
  `/orders/new`). A notice there says that nothing of order #N can be ordered
  any more, and names each of the three products with its reason. The rows,
  filters and paging are as before. A second test opens
  `/orders/new?from=<that id>` directly (as a reload or a typed URL would):
  the form sends the customer back to `/orders` with the same notice, and no
  order form is left in the page.
  It fails when: the form opens with nothing in it, a product is not named, or
  the direct URL shows an empty form.
- **C-3. A changed price is shown, and the total is at today's price.** An old
  order has a product that cost 18.90 and now costs 19.90, and one whose price
  did not change.
  It holds when: the notice names the changed product with both prices
  (`€18.90 → €19.90`), does not name the unchanged one, and the form's total
  is the sum at today's prices, in the old order's currency.
  It fails when: the old price is used anywhere in the total, or the unchanged
  product is listed as changed.
- **C-4. A product of the old order is in the form even when the form's own
  product list doesn't have it.** The form lists the first 100 active, priced
  products by name (`src/pages/OrderFormPage.tsx:19`). The test's product
  list mock does not contain the re-ordered product. The by-ID lookup returns
  it as active and priced.
  It holds when: the form shows a row for it, with the old quantity, and
  "Place order" sends it.
  It fails when: the product has no row, or it is missing from the request.
- **C-5. "Order again" is on every row, and the filled form survives a
  reload** (answer 4). The order list's test shows one order of each status,
  `PLACED`, `SHIPPED` and `CANCELLED`, and clicks "Order again" on the
  cancelled one, which has an orderable product. The form's test opens
  `/orders/new?from=<id>` directly, the way a reload would.
  It holds when: each row has an "Order again" button, the click goes to
  `/orders/new?from=<that order's id>`, and the form opened at that URL is
  filled. The "Cancel" button is still there for `PLACED` only.
  It fails when: a row has no button, or the form opened at the URL is empty.
- **C-6. When re-ordering can't be checked, the customer is told and nothing
  breaks.** Three tests: the old order can't be loaded (404 from
  orders-service, and a rejected request), clicked from the order list; the
  same, with the form opened at its URL; and a product lookup that fails with
  a network error while another product is orderable.
  It holds when: the first shows an error on the order list and stays there;
  the second shows an error and an empty form that can still be filled by
  hand; the third opens the form with the orderable product and names the
  other as "couldn't be checked".
  It fails when: the page shows nothing, throws, or places an order.
- **C-7. The notices are reachable for assistive technology.** The tests of
  both pages look the notice up by role.
  It holds when: each notice is found by `getByRole('status')`, holds the
  texts of C-1, C-2 and C-3, and its region is in the page, empty, before the
  check has finished (`research.md` 5: a live region injected with its text is
  often not announced).
  It fails when: a notice has no role, or the region appears only together
  with its text.

## Options

Given for the record; `poc` tries the one chosen.

1. **Check in the web, on the order list and again in the form** (chosen).
   One function loads the old order (`GET /api/v1/orders/{id}`), then each of
   its products by ID (`GET /api/products/{id}`, which also answers for
   inactive products, `fit.md`), and sorts each line into orderable, changed
   price or left out. The order list runs it on click, so it can stay put when
   nothing is orderable (answer 2). The form runs it again from `?from=<id>`,
   so a reload works and the check is fresh. Costs: one request per line, at
   most 50 (`openapi/orders.json:212`), done twice on the usual path. Risks: a
   product can still change between the check and "Place order"; then
   orders-service refuses with a 422, which the form already shows
   (`OrderFormPage.tsx:51-53`). No API change.
2. **Check in the form only, and send the customer back when nothing is
   orderable.** One check instead of two. But the form opens, shows "loading",
   then goes away again, which is what answer 2 asks to avoid. Kept only as
   the fallback for the direct URL (C-2).
3. **Pass the checked result from the list to the form in route state.** Saves
   the second check, but route state is lost when the URL is opened in a new
   tab and is unreliable on reload (`research.md` 4). Rejected.
4. **A re-order endpoint in orders-service** that checks and answers per line.
   One request, one place for the rule, and the app could use it too. Needs an
   API change and work in another repo. Worth it only if the web check proves
   too slow or the app needs the same. Not tried.

## What is built

In the `web` repo, in its own structure (`repos/web/constitution.md`,
"Layout" and "Conventions"), so the work can be taken over. In order:

1. **`src/lib/reorder.ts` and `src/lib/reorder.test.ts`** (C-1, C-2, C-3,
   C-6).
   - `planReorder`: a pure function. It takes the old order's lines, the old
     order's currency, and per product the lookup result (the product, "not
     found", or "couldn't be checked"). It returns the cart to start with, the
     products to add to the form's list, the lines left out with their reason
     (`missing`, `inactive`, `no-price`, `other-currency`, `unchecked`), and
     the price changes (old and new amount). It builds on `setQuantity` from
     `src/lib/cart.ts`, so quantities stay in 1..999 and one per product. A
     product sold today in another currency than the old order's is left out:
     orders-service refuses mixed currencies (`fit.md`). An old order with the
     same product on two lines gets the quantities added up, since the cart
     is keyed by product.
   - `leftOutText` and `priceChangeText`: the sentence for one left-out line
     and for one price change, so both pages say the same.
   - `loadReorder(orderId)`: the one place that calls `ordersApi` and
     `catalogApi` (all product lookups at once), then `planReorder`. It
     returns the plan, or an error message made with `errorMessage`. This is
     the first function in `src/lib/` that calls the API *(decision: both
     pages need it, and a page file has one default export)*.
   - Unit tests cover each reason, an unchanged price, a changed price,
     duplicate lines, all lines left out, and `loadReorder` with the clients
     mocked as the page tests do.
2. **`src/pages/OrderListPage.tsx` and its test** (C-2, C-5, C-6, C-7).
   An "Order again" button in each row's last cell, for every status, next to
   "Cancel" where that is shown. On click it runs `loadReorder`. While it
   runs, the row's button is disabled and the status region says "Checking
   order #N…". When at least one line is orderable it navigates to
   `/orders/new?from=<id>`. When none is, it stays and shows the notice: a
   sentence for the order and a list with one `leftOutText` per product. When
   the order can't be loaded it shows the error in the page's existing
   `<p className="error">`. The status region (`role="status"`, class
   `notice`) is always rendered. It also shows a notice handed over by the
   form (item 3). The existing "Order #N placed." notice, the "Cancel" button
   and their tests are unchanged.
3. **`src/pages/OrderFormPage.tsx` and its test** (C-1, C-2, C-3, C-4, C-6,
   C-7). Reads `from` from the query string (`useSearchParams`, as
   `OrderListPage.tsx:11` does). Runs `loadReorder` in an effect with the
   repo's `cancelled` guard, next to the product list load. Merges the
   re-ordered products into the form's product list by ID. Starts the cart
   from the plan. Takes the display currency from the old order, not from the
   first product (`OrderFormPage.tsx:39`), when re-ordering. Shows the notice
   (left-out lines and price changes) in a region with `role="status"` that
   is always rendered, above the table. When the plan has no orderable line
   (only reachable by the URL), it navigates to `/orders` with `replace` and
   hands the left-out lines over in route state, for the list to show
   *(decision: a one-time message, not data; if it is lost on a reload,
   nothing is lost but the message)*. When the old order can't be loaded, it
   shows the error and the empty form. The rest of the form works as today.
   No delivery note is copied (answer 4; the form on `main` has no note
   field). The existing tests stay as they are and keep passing.
4. **`src/test/api-mock.ts`** may get more sample products and sample old
   orders, if the tests need them. `sampleProducts` keeps its three products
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
- **Speed.** Up to 50 product lookups at once, twice on the usual path, are
  assumed fast enough (`fit.md`, assumption 6). Not measured: that needs the
  running stack.
- **Screen readers.** C-7 checks the markup only. Nobody listens to it with
  VoiceOver or NVDA.
- **Localization.** New text is hard-coded English like the rest of the web
  shop. There is no localization mechanism in the repo
  (`repos/web/constitution.md`, "User-facing text"). Real work needs one.
- **Left out:** the mobile app's "My orders"; substitutes for a product that
  is gone (the catalog has no data for it, `fit.md`; answer 2 doesn't ask for
  one); ordering at the old price (answer 3); any login or check that the
  order is the customer's own (there is no login, `fit.md`, "Roles"); E2E
  tests, which need the running stack.

## Allowed

- Changing and adding the files under **What is built**, and nothing else.
- Adding a type alias to `src/api/client.ts` if a schema type is needed that
  has none yet.

Not allowed: adding or upgrading a dependency, any change to `openapi/` or
`src/api/generated/`, any change in orders-service, catalog-service or mobile,
any change to CI, build or deployment files, and changing an existing test or
the `data-testid`s, `aria-label`s, labels, button names and texts the E2E
tests use ("Place order", "Cancel", "Customer ID", "Order #N placed.").
