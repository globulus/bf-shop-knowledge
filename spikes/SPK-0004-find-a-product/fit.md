# SPK-0004 fit: Find a product

Mode `fit`, effort `feature`, tied to the product (repo `web`).
Written by RUN-20261214T121353Z-spike-planner.

## What is asked

The note (`notes/note-1.md:1`):

> The product list is getting long. Customers should be able to type a few
> letters and see only the products that match, by name or by what the
> product is for. It has to work on a phone too.

So: as a customer types into a search field, the product list narrows to the
products that match. A product matches by its name, or by "what the product
is for". The customer does not need to press a button. It also works on a
phone.

**The one question the spike answers:** can a customer narrow the product list
as they type, matching name and purpose, on the web shop and on a phone, with
the data and services the product has today, quickly enough to feel instant?

## What exists

| What | Where it shows |
|---|---|
| The web product list has a search field and a **Search** button. The search runs only on submit, not while typing. | `web` `src/pages/ProductListPage.tsx:41-44,51-70` |
| The web search sends `q` to catalog-service with `pageSize: 100`. There is no paging, so the list never shows more than 100 products. | `web` `src/pages/ProductListPage.tsx:22`; `repos/web/constitution.md:191-194` |
| The search placeholder says "Name or SKU". | `web` `src/pages/ProductListPage.tsx:54` |
| The web list also filters by category (a dropdown). | `web` `src/pages/ProductListPage.tsx:56-69` |
| catalog-service `GET /api/products?q=` matches `q` as a case-insensitive substring of the name or the SKU (`lower(...) like '%q%'`). It does not search the description or the category name. | `catalog-service` `repository/ProductRepository.java:14-24` |
| The service trims `q` and treats a blank `q` as no filter. Results are sorted by name; `pageSize` is clamped to 1..200. | `catalog-service` `service/CatalogService.java:40-43` |
| `%` and `_` in `q` are not escaped, so they act as LIKE wildcards. | `catalog-service` `repository/ProductRepository.java:18-19` |
| Each product on a result page costs one extra price query (N+1). | `catalog-service` `service/CatalogService.java:45` |
| A product has a `description` of up to 2000 characters and an optional category. | `catalog-service` `db/migration/V1__init.sql:7-15` |
| Neither client shows the description anywhere. | No use of `description` in `web` `src/pages/` or `mobile` `lib/screens/` |
| Search is tested: service by text and category (`CatalogServiceTest.java:78-98`), web unit test (`ProductListPage.test.tsx:52-60`), web E2E "search narrows the list" (`e2e/products.spec.ts:13-25`). | the files named |
| The mobile app's product screen has **no search field**. It loads one page of 50 products, with pull to refresh. | `mobile` `lib/screens/products_screen.dart:16-61`; `lib/data/api_shop_repository.dart:28-31` |
| The mobile repository already takes a `query` argument, but no screen passes one. | `mobile` `lib/data/shop_repository.dart:7`; `lib/data/api_shop_repository.dart:28-29` |
| The web page sets a mobile viewport, but its stylesheet has no media queries. The product list is a four-column table. | `web` `index.html:6`; no `@media` in `web` `src/`; `ProductListPage.tsx:80-99` |
| Neither client has a localization mechanism. All text is hard-coded English. | `repos/web/constitution.md:107-110`; `repos/mobile/constitution.md:140-146` |

No requirement covers product search or the product list. `prd/requirements/`
holds only FR-0001 to FR-0003 (the delivery note), and no `catalog` module
page exists in `prd/modules/`.

## Where it fits

- **Modules:** catalog (the search API), web (product list), mobile (products
  tab).
- **Screens:** web `/products` (`ProductListPage`). The app's Products tab
  (`ProductsScreen`). Perhaps the web order form, which also lists up to 100
  products with no filter (`web` `src/pages/OrderFormPage.tsx:19`). The note
  does not name it. *Assumption:* the order form is out of scope.
- **Roles:** customers only, on the web (`web-customer`) and in the app
  (`demo-customer`) (`prd/overview.md:18-20`). Staff are not involved.
- **Data:** `products.name`, `products.sku`, `products.description`,
  `categories.name` (catalog-service). Read only.
- **API:** `GET /api/products` (`q`, `categoryId`, `page`, `pageSize`). Matching
  on more fields changes what `q` means without changing its shape. The
  web and mobile copies of `openapi/catalog.json` change only if a parameter
  or field is added.

## What it contradicts

No requirement (`FR`, `NFR`) or decision (`DEC-0001` to `DEC-0009`) covers
product search. The idea contradicts none of them.

It does run into these repository rules, which are not product requirements:

- `repos/web/constitution.md:170-174`: "button names (… "Search"), the "Name
  or SKU" placeholder … the e2e tests in `e2e/` find elements by them, and the
  e2e tests also run from the dev-env repo's nightly workflow." Search as you
  type may drop the button, and matching by purpose makes "Name or SKU"
  wrong. Changing either means changing `e2e/products.spec.ts` and the
  dev-env nightly run in the same change.
- `repos/catalog-service/constitution.md:156-161`: the API's response shapes
  are a contract. Changing what `q` matches keeps the shape. Adding a field
  (such as the description in the list) or a parameter is a contract change,
  and the clients change with it (`prd/overview.md:46-47`).
- Common constitution §6: user-facing text goes through the localization
  mechanism. The web and mobile repos have none
  (`repos/web/constitution.md:107-110`, `repos/mobile/constitution.md:140-146`).
  New text ("No products match", a placeholder) has nowhere to go until the
  maintainer says how. This is already open from onboarding and is not new
  with this spike.

## What has to be true

Riskiest first.

1. **"What the product is for" is somewhere in the data.** The only places it
   could be are the description and the category. *Unknown:* whether the
   descriptions are filled in. Staff edit the catalog straight in the
   database (`prd/overview.md:20-21`), the clients never show the description,
   and no test or seed I can read has one. If the descriptions are empty or
   say nothing of use, matching on them finds nothing. Then the purpose has to
   come from the category name, or from new data such as tags.
2. **We know what the note means by "what the product is for".** It could mean
   the category (a "grinder"), the description's text ("for espresso"), or
   words the customer uses that the product text doesn't contain. Each one
   means a different design. This is the client's call.
3. **The search runs on the server, not on a list held by the client.** The web
   loads at most 100 products and the app 50
   (`ProductListPage.tsx:22`, `api_shop_repository.dart:29`). The note says
   the list "is getting long". Filtering in the browser or the app would
   silently miss every product after the first page. So every few keystrokes
   cost one request to catalog-service.
4. **A request per pause in typing is fast enough.** Matching uses
   `like '%q%'`, which can't use an ordinary index. Each result page also adds
   one price query per product (N+1). *Assumption:* the catalog has hundreds
   of products, not tens of thousands, so this stays well under the time a
   person notices. Nobody has measured it.
5. **Late responses never overwrite newer ones.** A slow answer for "gr"
   arriving after the answer for "grin" must be thrown away. The web page
   already guards against this with a `cancelled` flag
   (`ProductListPage.tsx:19,25,36-38`). The app's `FutureBuilder` has no
   such guard yet.
6. **"A few letters" gives a useful list.** Substring matching on one or two
   letters across descriptions of up to 2000 characters matches almost
   everything. There may need to be a minimum length, word-start matching, or
   a ranking that puts name matches first. None of these exist today:
   results are sorted by name only (`CatalogService.java:42`).
7. **"Work on a phone" can be met.** This is unclear: it could mean the app
   (which has no search at all today), the web shop in a phone's browser
   (whose four-column table has no narrow layout), or both. The spike's repo
   is `web`. *Assumption until answered:* both.
8. **Case and accents behave the way customers expect.** `lower()` handles
   case. Accents are not folded: "kava" will not find "káva". If customers
   type without diacritics, the database needs accent-insensitive matching,
   which means a migration (an extension or a new column). Tests run on H2
   (`repos/catalog-service/constitution.md:14-15`), which may not support
   that.
9. **`%` and `_` typed by a customer do not match everything.** Today they do
   (`ProductRepository.java:18-19`). Search as you type makes this easier to
   hit.
