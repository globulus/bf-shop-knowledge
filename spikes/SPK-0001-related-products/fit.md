# SPK-0001 fit: Related products

Spike: tied to the product, repo `web`, effort `sketch`. Written by
RUN-20261214T101955Z-spike-planner. Nothing here is a requirement.

## What is asked

The whole note (`notes/note-1.md:1`):

> "Show related products on each product, so people add more to their order."

So: when a customer looks at a product, the shop shows other products that
go with it, so the customer orders more of them. The goal is a larger order,
not finding things.

**The one question the spike answers:** can the web shop show, for a product,
a short list of related products that a customer can add to their order in
one step, using data the product already has or can cheaply get, and do
those lists look sensible on the shop's real catalog?

Note: the spike can show that the feature works and that the lists make
sense. It can't show that people actually order more. That needs real
traffic and a measurement (see the assumption A-3).

## What exists

| What | Today | Source |
|---|---|---|
| Related products | Nothing. No code or document mentions related, recommended, similar or cross-sell products. | `rg -i "related\|recommend\|crosssell\|cross-sell\|upsell"` over the `src/`/`lib/` of web, catalog-service, orders-service and mobile: no hits |
| A page for one product | **None on the web.** Routes: `/products` (list), `/orders/new`, `/orders`. A product row isn't a link. | `web src/App.tsx:18-24`, `src/pages/ProductListPage.tsx:90-97` |
| Adding a product to the order from the product list | **None.** The list only links to "Start an order →". | `web src/pages/ProductListPage.tsx:71-73` |
| The web cart | Local state of the order form page, lost when you leave it. Every priced product (up to 100) is listed there with a quantity field. | `web src/pages/OrderFormPage.tsx:10-12,17-29,85-100`; `src/lib/cart.ts` |
| Product data that could link products | Category (one, optional), name, description, SKU. No tags, no link between products. | `catalog-service db/migration/V1__init.sql:7-15` |
| Lookup of one product | `GET /api/products/{id}` exists. The web doesn't call it. | `repos/catalog-service/system.md:15`, `repos/web/system.md:29-36` |
| Products in the same category | `GET /api/products?categoryId=` already does it. | `repos/catalog-service/system.md:14`; used by `ProductListPage.tsx:22` |
| What was bought together | `order_lines` holds `product_id` per `order_id`, across all customers. No endpoint aggregates it; the list endpoint is per customer. | `orders-service db/migration/V1__create_orders.sql:13-20`; `repos/orders-service/system.md:26-32` |
| Mobile | A product list with add-to-cart and a shared `Cart`; no product page either. Not in this spike's repo. | `repos/mobile/modules.md` (Screens, Cart state) |
| Localization of UI text | None. The web hard-codes English; how new text is localized is still open (onboarding F-01). | `repos/web/constitution.md:107-110` |

## Where it fits

- **Module web:** a new product screen (for example `/products/:id`) reached
  from the product list, or a "goes well with" block on the order form, where
  the cart lives today. Which one is a product question (see A-2).
  Either way the page needs a way to add a product to the order. Today the
  cart can't survive leaving the order form, so the product screen route also
  means sharing the cart between pages (`OrderFormPage.tsx:12`).
- **Module catalog (catalog-service):** if relatedness is curated or computed
  in the catalog: a new endpoint such as `GET /api/products/{id}/related`, and
  for curated links a new table and Flyway migration (`V2__…`).
- **Module orders (orders-service):** only if relatedness comes from what was
  bought together: a new read endpoint aggregating `order_lines`.
- **API contracts:** any new endpoint changes `openapi/catalog.json` or
  `openapi/orders.json`, and the web's generated types
  (`repos/web/constitution.md:155-163`). The mobile repo keeps its own copies.
  It doesn't have to take the change until it uses it.
- **Roles:** `customer` only (`roles.md:7`). For curated links, the shop's
  staff, who today edit the catalog straight in the database
  (`prd/overview.md:20`).
- **Data:** products, categories, current prices; perhaps order lines.

## What it contradicts

No FR or DEC goes against it. FR-0001–FR-0003 and DEC-0001–DEC-0009 are all
about the delivery note. These points rub, and the plan must deal with them:

- `prd/overview.md:20`: "The shop's staff change the catalog and prices
  directly in the database for now." Hand-picked related products would
  then also be kept by hand in the database. There would be no screen for
  it. Either that stays so, or a staff screen comes in, which the product
  doesn't have.
- `prd/overview.md:26`: "Change the APIs and their clients together, in one
  release, when an issue needs it." A new catalog or orders endpoint ships
  with the web client that uses it. If mobile is to show related products
  too, it ships with mobile as well.
- `repos/web/constitution.md:107-110`: new user-facing text (the block's
  heading, the add button) has no localization mechanism to go through.
  The common constitution says user text is never hard-coded. A sketch can
  live with that; anything kept needs the project's answer.
- `repos/web/constitution.md:170-174`: the order form's labels and test IDs
  are used by the e2e tests and dev-env's nightly run. A block on the order
  form must leave them as they are.

## What has to be true

Riskiest first. All are assumptions until shown.

1. **A-1. There is a signal that makes the lists sensible.** The catalog has
   only category and free text to link products by
   (`V1__init.sql:7-15`). "Same category" gives more of the same kind
   (grinder → other grinders). That helps choosing, but adds little to an
   order. Things that go with a product (grinder → beans, brewer → filters)
   need hand-picked links or bought-together data. Assumed: the order
   history is too thin for bought-together data on its own. Unverified: the
   dev-env seed data isn't in any repo read here.
2. **A-2. There is a place where "each product" is shown.** The web has no
   product page (`App.tsx:18-24`). Either the spike builds one, and with it a
   cart that outlives the order form, or "each product" means each product
   row in the order form. Which one the note means is open.
3. **A-3. A larger order is what counts, and someone will measure it.** The
   note says "so people add more to their order". Nothing in the product
   records views or clicks. Assumed: the spike only shows that it works and
   that the lists look right. Whether orders grow is for after release.
4. **A-4. Someone keeps hand-picked links.** If the lists are curated, the
   staff keep them in the database by hand (`prd/overview.md:20`). Assumed
   to be acceptable for a catalog of about 100 products. The web lists at
   most 100 (`repos/web/constitution.md:191-194`); the real size isn't
   known.
5. **A-5. Only active, priced products are shown.** The order form drops
   products without a price (`OrderFormPage.tsx:24-25`). orders-service
   refuses inactive or unpriced ones (`repos/orders-service/system.md:28`).
   A related list must filter them out the same way.
6. **A-6. Web only, for now.** The spike is tied to `web`. The mobile app
   has a list with add-to-cart but no product page (`repos/mobile/modules.md`).
   Assumed: mobile comes later, if at all.
