# SPK-0001 plan: Related products

Spike: tied to the product, repo `web`, effort `sketch`. Written by
RUN-20261214T104745Z-spike-planner. Built on `notes/note-1.md`, `fit.md`
and `research.md`. There is no `questions.md` yet, so there are no answers to
plan on. Where this plan rests on my own suggestion, it says so (marked
**Assumed**).

## Question

Can the web shop show, next to a product the customer is ordering, a short
list of products that go with it, sensible on the shop's catalog, that the
customer adds to the order in one click, without a new endpoint or a
migration?

- **Yes:** on the seeded catalog, most orderable products get a list a person
  judges sensible (complements, not more of the same). Nothing unorderable is
  shown. One click adds the product to the order and the total changes. The
  existing order form and its tests are unchanged.
- **No:** the lists can't be made sensible from what the shop has (category
  alone gives substitutes, hand-picked links are too few or too much work),
  or adding needs more than the order form can give without a new cart.

Like fit.md says, the spike can't show that orders grow (A-3). Nothing in the
product measures it, and the dev stack has no traffic.

## Claims

Riskiest first.

- **C-1. Hand-picked links give sensible lists; same category doesn't.**
  Proven by a script that prints, for every product of the seeded catalog
  (`code-main seed/catalog.sql:11-24`, 12 products), two lists side by side:
  the hand-picked links and the "same category" products. The output goes to
  `evidence/lists.md`, and a person marks each list *sensible* or *not*.
  It holds when at least 8 of the 10 orderable products have a sensible
  hand-picked list (at most 3 items, each a thing you would buy with it).
  It must also beat same category on most of them. It fails when the
  hand-picked lists aren't better, or when most products have no natural
  complement in this catalog.
- **C-2. Only orderable products are shown.** Links are resolved against the
  products the order form already loaded: active ones only
  (`activeOnly` defaults to `true`, `repos/catalog-service/system.md:14`) and
  only those with a price (`OrderFormPage.tsx:24-25`). Proven by a unit test
  with the seed's own traps. The dripper (6) links to the paper filters (12,
  no price) and to the old hand grinder (11, inactive). Neither may appear.
  A product whose links are all unorderable shows no block. It fails if
  either one is rendered.
- **C-3. One click adds a related product to the order.** On the order form,
  with a product in the cart, a "Goes well with" block lists the related
  products not yet in the cart, each with an "Add" button. Clicking it sets
  that product's quantity to 1. The row's quantity field shows 1, the total
  changes, and the product leaves the block. A `role="status"` region
  (present and empty from the start) announces "Added <name>"
  (`research.md` §6). Proven by a component test in
  `OrderFormPage.test.tsx`, and by hand on the dev stack with a screenshot in
  `evidence/`. It fails if the click doesn't change the quantity and total.
- **C-4. The existing order form is untouched.** Labels, test IDs and
  behaviour the e2e tests and the nightly run use stay as they are
  (`repos/web/constitution.md:170-174`). With an empty cart there is no block.
  Proven by the existing unit tests and `e2e/orders.spec.ts` passing
  unchanged. It fails if any of them has to be edited.

## Options

| | Option | Cost | Risk |
|---|---|---|---|
| O-1 | **Hand-picked links**: a map `productId → [productId]`, kept by people. In the sketch it is a static file in `web`. For real it is a link table in catalog-service (`product_id, related_product_id, position`) and an endpoint. | Sketch: one data file, no backend. Real: a migration, one endpoint, contract change, staff keep rows by hand (`prd/overview.md:20`). | Doesn't scale past a small catalog without a staff screen. Links rot when products go inactive (C-2 covers the display side). |
| O-2 | **Same category**: `GET /api/products?categoryId=` (exists, `repos/catalog-service/system.md:14`). | Nearly none. No backend change. | Gives substitutes (grinder → other grinder). Research says complements raise order value and alternatives suit browsing (`research.md` §2–3). Probably fails the note's aim. |
| O-3 | **Category rules**: a small map `category → complement categories` (Grinders → Coffee, Brewing → Coffee and Accessories). | Small: a few rows instead of one per product. | Coarse. It shows a whole category, so it needs a cut-off and an order. "Espresso beans" next to a pour-over dripper is wrong. |
| O-4 | **Bought together**: self-join of `order_lines` in orders-service (`research.md` §4). | A new aggregating endpoint across customers, which is new for orders-service (`repos/orders-service/system.md:26-32`). | Too little data. The seed places 3 orders per demo customer (`code-main seed.sh:49-51`). Research found that pairs need to repeat (≥ 3 orders suggested) before this is more than noise. |

**Tried in code: O-1, hand-picked links**, with O-2 printed beside it for
comparison in C-1. Why: the riskiest claim is whether a sensible signal
exists at all (fit.md A-1). Hand-picked links are the best case. If they
don't make sensible lists on this catalog, nothing cheaper will. O-2 costs
nothing to print beside it, and it shows whether the cheap way is good enough.
O-3 is how O-1 would scale, so it is for the report, not for code. O-4 waits
for real order volume.

**Where:** the block goes **on the order form, below the product table**.
It does not go on a new product page. **Assumed** (asked as a question): the
web has no product page (`App.tsx:18-24`), and the cart lives only in the
order form (`OrderFormPage.tsx:12`). A product page would also mean a shared
cart, which the riskiest claim doesn't need. Research puts complements
"below the cart contents", not in the checkout step (`research.md` §3).

## What is built

In `web`, in the product's own structure. Order = riskiest claim first.

1. **`src/lib/related.ts` + `src/lib/related-links.json`** (C-1, C-2).
   The link map for the 12 seeded products, at most 3 links each, written
   by the builder from the seed's names and descriptions. The lists are
   for C-1 to judge, so the builder writes down why each link is there.
   The module exports `relatedFor(productIds, orderable): Product[]`. It
   merges the links of every product in the cart and drops products
   already in the cart and products not in `orderable`. It keeps link
   order and caps the result at 4. Unit tests in `src/lib/related.test.ts`
   cover the traps of C-2.
2. **`scripts/related-lists.mjs`**, a `node` script in `web` (C-1). It reads the seed catalog as
   served by the dev stack's `GET /api/products?activeOnly=false&pageSize=200`.
   For each product, it prints its hand-picked list and its same-category
   list as a Markdown table, for `evidence/lists.md`.
3. **The block in `src/pages/OrderFormPage.tsx`** (C-3, C-4). A
   `<section aria-labelledby>` with an `<h2>` "Goes well with", below the
   product table and above the total. One row per related product: name,
   price (`formatMoney`) and an "Add" button that calls the existing
   `setQuantity(c, id, 1)` (`src/lib/cart.ts:8`). There is also a persistent
   `role="status"` region. The block is hidden when the list is empty. The
   page has no new fetch, because it reuses the `products` it has already
   loaded. Tests are added to `OrderFormPage.test.tsx` with the existing
   `src/test/api-mock.ts`.
4. **Check by hand on the dev stack** (C-3): add the hand grinder, see the
   beans. Click "Add" and see the quantity, the total and the block update.
   Screenshot to `evidence/`.

Product parts reused: `catalogApi` and `Product` (`src/api/client.ts`),
`setQuantity` and `cartTotal` (`src/lib/cart.ts`), `formatMoney`
(`src/lib/money.ts`), the page's existing styles (`src/index.css`).

## What is faked

- **The links** live in a static JSON file in `web`, not in catalog-service.
  Nobody but the builder keeps them, and no staff workflow exists.
- **The catalog** is the 12-product demo seed. The real catalog's size and
  shape are not known (fit.md A-4).
- **Text** ("Goes well with", "Add", "Added …") is hard-coded English, as the
  rest of the web is today. The project has no localization mechanism yet
  (`repos/web/constitution.md:107-110`). Nothing of it is ready to keep.
- **Left out:** a product page; a cart shared between pages; mobile
  (fit.md A-6); bought-together data (O-4); category rules (O-3); any
  measurement of order size (A-3); a slow-network or error state for the
  block (it adds no request of its own).

## Allowed

- New files in `web`: `src/lib/related.ts`, `src/lib/related.test.ts`,
  `src/lib/related-links.json`, `scripts/related-lists.mjs`.
- Changes in `web`: `src/pages/OrderFormPage.tsx` (the block, added below
  the table; existing labels and test IDs unchanged) and
  `src/pages/OrderFormPage.test.tsx` (new tests only; existing tests
  untouched).
- Reading the dev stack's catalog API with `activeOnly=false`, for the C-1
  script only.
- Hard-coded English UI text in the prototype, as above.

Not allowed: new dependencies, migrations, changes to any API contract or
`openapi/` file, changes in catalog-service, orders-service, mobile or the
dev environment, and edits to the existing e2e tests.
