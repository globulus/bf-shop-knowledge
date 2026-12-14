# SPK-0002 fit: Order again

Tied to the product. Repo of the spike: `web`. Effort: `poc`.
Nothing here is a requirement. Paths below are relative to each code repo's root.

## What is asked

Customers often buy the same things every few weeks. From their list of orders
they should be able to take an old order and order the same products again,
without picking them one by one (`notes/reorder.md:3-5`). The notes ask one
thing outright: "what happens with products that are gone or cost something
else now?" (`notes/reorder.md:7`).

**The question of the spike:** can a customer on the web shop start a new order
from an old one, with its products and quantities filled in, so that products
that are no longer for sale and prices that changed are handled clearly and the
order still goes through?

## What exists

- **No "order again" anywhere.** A search for `reorder`, `order again` and
  `repeat` in web `src/`, mobile `lib/`, orders-service and catalog-service
  `src/` finds nothing.
- **The web order list** (`src/pages/OrderListPage.tsx`) is titled "Orders"
  (line 67). It lists any customer's orders, filtered by a typed customer ID
  (lines 71-80) and status, 10 per page, newest first. Each row shows id, date,
  status, item count and total, and a Cancel button for `PLACED` orders
  (lines 115-131). It shows no order lines and has no detail view
  (`src/App.tsx:18-24`: routes `/products`, `/orders/new`, `/orders` only).
- **The list API carries no lines.** `GET /api/v1/orders` returns
  `OrderSummaryDto` (id, customerId, status, itemCount, totalAmount, currency,
  createdAt; `openapi/orders.json:295-324`). The lines come only from
  `GET /api/v1/orders/{id}` as `OrderResponse.lines`, each with `productId`,
  `productName`, `quantity`, `unitPrice`, `lineTotal`
  (`openapi/orders.json:94`, `234-281`).
- **An old line keeps the catalog product ID and the old price.**
  `OrderLine` (orders-service `domain/OrderLine.java:33-45`) stores
  `productId` (not a foreign key; the catalog is another database), and
  `productName` and `unitPrice` as they were when the order was placed.
- **The web order form** (`src/pages/OrderFormPage.tsx`) loads
  `GET /api/products?pageSize=100` (line 19). That is active products only, by
  name, the first 100 (catalog `ProductController.java:37-45`). It then drops
  products without a current price (line 25). The cart is a local
  `Record<productId, quantity>` in the page's state (line 12; `src/lib/cart.ts:1`),
  starting empty. Nothing can pass a cart into the page.
- **orders-service prices every new order at today's price.**
  `OrderService.createOrder` (orders-service `service/OrderService.java:62-79`)
  looks each product up in catalog-service and takes its current name and price.
  It rejects the whole order at the first product that:
  - doesn't exist (catalog 404),
  - is inactive,
  - has no current price,
  - is priced in a currency other than the order's first line.

  The answer is HTTP 422 with `detail` and `productId` (`api/ApiExceptionHandler.java:25-30`).
  The web form shows only `detail` (`src/api/client.ts:24-31`).
- **Products are not deleted through the API.** catalog-service has no DELETE
  endpoint (`web/ProductController.java`). A product goes away by being set
  inactive (`service/CatalogService.java:74`) or by losing its current price.
  Staff change the catalog and prices directly in the database
  (`prd/overview.md:20`), so a product may also be missing (404).
- **The current price** of a product comes from `GET /api/products/{id}` as
  `price`, or `null` (catalog `README.md:34-38`). This works for inactive
  products too (`CatalogService.get`, line 51).
- **Duplicate lines.** orders-service keeps only the last quantity of a product
  sent twice (orders-service `docs/KNOWN_ISSUES.md:7-21`). The web cart is keyed
  by product, so the web never sends one twice (`src/lib/cart.ts:19-27`).
- **The app** has a "My orders" screen (mobile `lib/screens/my_orders_screen.dart`;
  glossary: newest first, first 50 only). It has no "order again" either.
- **Requirements:** FR-0001 to FR-0003 (delivery note) are the only ones. None
  covers re-ordering.
- **No localization in the web shop.** All text is hard-coded English, and
  there is no i18n library in `package.json`. FR-0002.AC-4 asks for a
  "localized accessible label", and no mechanism for it exists yet.

## Where it fits

- **Screens (web):**
  - The order list (`OrderListPage.tsx`): an "Order again" action per row.
  - The order form (`OrderFormPage.tsx`): opened with the old order's
    products and quantities already in the cart, and a notice for what
    couldn't be taken over or now costs something else.
- **Modules:** web (the whole idea can live here). orders (read only:
  `GET /api/v1/orders/{id}` for the lines, `POST /api/v1/orders` as today).
  catalog (read only: current product state and price). mobile only if the app
  gets the same later; out of this spike's repo.
- **Roles:** the customer. There is no login (`prd/overview.md:18-19`). An
  order is "theirs" only through the typed customer ID.
- **Data:** the old order's `lines[].productId`, `quantity`, `productName`,
  `unitPrice` and `currency`. The product's current `active`, `price.amount`
  and `price.currency`. No new stored data is needed for the plain case.

## What it contradicts

Nothing found. In detail:

- **DEC-0004 / FR-0002.AC-5** ("the web shop offers no way to change the note").
  Re-ordering makes a new order and doesn't change the old one's note, so no
  contradiction. Whether the old **delivery note** is carried into the new
  order is open. FR-0002.AC-1 has the customer *write* the note in the form.
  Copying it silently would put an old instruction ("leave it with the
  neighbour") on a new delivery. This spike assumes the note is not copied.
- **FR-0001.AC-4** (no operation changes an existing order's note). Untouched:
  nothing here changes an existing order.
- **Pricing.** orders-service takes today's price by design
  (orders-service `README.md:4`). A re-order at the *old* price would go against
  that and need an API change. Assumed not wanted.

## What has to be true

Riskiest first. *(assumption)* marks what nothing in the notes or the product
confirms.

1. **The customer reviews the order before it is placed.** "Order again" fills
   the order form and does not place the order at once. *(assumption)* The notes
   say "order the same products again, without putting them together one by one",
   which fits both. A one-click order would place it at prices the customer
   hasn't seen. Everything below changes if this is wrong.
2. **Products that can't be ordered can be told apart before placing.** The web
   can find, per old line, whether the product is missing (404), inactive,
   without a current price, or in another currency. It does this with what
   catalog-service already offers: `GET /api/products/{id}` per line, or the
   form's product list. The order can then go through with the rest. Otherwise
   orders-service refuses the whole order on the first such product with a 422,
   and the customer is stuck.
3. **Leaving such products out and saying so is the wanted answer** to "products
   that are gone". *(assumption)* Others would be: block the re-order, or offer
   a substitute. No substitute exists in the catalog's data (no "replaced by"
   field, catalog `ProductResponse`).
4. **Today's price applies, and the customer is told which prices changed.**
   *(assumption)* For each line, compare the old `unitPrice` with the current
   `price.amount`, both in the same currency. orders-service charges today's
   price anyway.
5. **The order form can show every product of the old order.** Today it shows
   only the first 100 active, priced products by name (`OrderFormPage.tsx:19`).
   Once the catalog has more, a re-ordered product past the 100th has no row in
   the form. It is not shown and not sent, so it is silently lost. The form must
   load the re-ordered products by ID, or the limit must hold.
6. **No API change is needed.** The web gets the lines from
   `GET /api/v1/orders/{id}` and the product state from catalog-service. One call
   per line, at most 50 lines (`CreateOrderRequest.lines` `maxItems: 50`,
   `openapi/orders.json:212`). That is assumed fast enough.
7. **The old quantities are still valid.** 1 to 999 per line and at most 50
   lines, as when the order was placed (`openapi/orders.json:212`, `228-229`).
   Holds by construction, unless the limits change.
8. **Any order in the list may be ordered again.** That includes cancelled and
   shipped ones. *(assumption)*
9. **The old delivery note is not copied** (see above). *(assumption)*
