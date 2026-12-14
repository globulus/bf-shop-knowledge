# SPK-0004 plan: Find a product

Mode `plan`, effort `feature`, tied to the product (prototype repo `web`).
Written by RUN-20261214T121649Z-spike-planner.
It rests on `notes/note-1.md`, `fit.md` and `research.md`. No answers yet:
`questions.md` does not exist. Where this plan goes with its own answer to an
open question, it says so (*Assumption*).

## Question

Can a customer on the web shop narrow the product list as they type, by name
or by what the product is for, on a phone as well as a desktop, with the
catalog API as it is today?

- **Yes:** on the seeded stack, typing a few letters narrows `/products` at
  once. Words that are only in a description or a category name find the
  right products. The page works in a phone-sized browser without sideways
  scrolling. No API, migration or dependency changes.
- **No:** purpose words find nothing useful on the seed data, or the narrowed
  list lags behind typing, or the page can't be used on a phone without a
  backend change.
- **Partly:** it works on the seed data, but only up to a catalog size that
  the real catalog may pass. Then the matching has to move into
  catalog-service (Option A below).

## What the code already gives

These facts decide the plan:

- The list response already carries each product's `description`
  (`ProductResponse.description`, `web` `src/api/generated/catalog.ts:130-140`;
  `catalog-service` `web/dto/ProductDtos.java:30`). The web never shows it.
- The server's `q` matches name and SKU only (`fit.md`, "What exists"). The
  builder can change `web` alone, so the server's matching can't change in this
  spike.
- `GET /api/products` pages from 0, `pageSize` up to 200, and returns `total`
  (`catalog-service` `service/CatalogService.java:42`, `ProductDtos.java:36`).
  Active products only by default (`ProductController.java:41`).
- The seed (`code-main` `seed/catalog.sql:4-24`) has 4 categories and 12
  products. 11 are active. 10 have a description. That is the data the tester
  sees. Purpose words that occur only in a description or a category name:

  | Typed | Should find | Matches by |
  |---|---|---|
  | `brewing` | Pour-over dripper, French press 8 cup, Paper filters (100) | category "Brewing" only |
  | `burr` | Hand grinder, Electric grinder | description only ("Steel burrs", "40 mm flat burrs") |
  | `timer` | Coffee scale | description only ("With timer.") |
  | `ethiopia` | Filter beans 250g | description only |
  | `dripper` | Pour-over dripper (name), then Paper filters (100) (description "For the pour-over dripper.") | name, then description |
  | `grinder` | Electric grinder, Hand grinder. Never "Hand grinder (old model)" (inactive) | name |

  None of these words except `grinder` and `dripper` finds anything with
  today's server search.

## Options

| | Option | Cost | Risk |
|---|---|---|---|
| A | catalog-service matches `q` on name, SKU, description and category name, folds case and accents, escapes `%`/`_`, ranks name matches first. Web debounces about 300 ms and asks per pause in typing. | Changes in catalog-service (query, ranking, likely a normalised search column = migration, Testcontainers for tests: `research.md` §2-3) and in web. Same API shape, new meaning of `q`. | Not buildable here: the builder has `web` only. Request per pause, stale responses, N+1 price query per page. |
| B | Web loads the whole active catalog once (every page of 200) and filters in the browser on name, SKU, description and category name. | `web` only. No API, migration or dependency change. | Load cost grows with the catalog: one request per 200 products, plus the N+1 price query on the server. Fine for hundreds, not for tens of thousands (*assumption*, unmeasured). |
| C | Web keeps server `q` for name/SKU and adds, per typed text, one request per category whose name matches. | `web` only. | Still never matches descriptions. Several requests per pause. Merging and ranking results on the client. Worst of both. |

**Tried in code: B.** It is the only one that answers the whole question with
the repo the builder has. It also answers the riskiest part, whether purpose
words find the right products, the same way A would. The matching lives in one
pure module with no React in it, written so that its rules (fields, folding,
ranking) can be ported to catalog-service unchanged if the catalog turns out
too big for B. Instant filtering also removes the stale-response problem
(`fit.md` item 5) for the text: there is one load, not one per keystroke.

## Claims

Riskiest first. "Builder" proves with unit and component tests on made-up data
(Vitest, `npm test`), and writes the E2E tests. "Tester" uses the running stack
with the project's seed, as a customer, at `/products` (no sign-in: the web has
none, `repos/web/constitution.md:180-182`), and runs `npm run e2e` against it.

### C-1. Purpose words find the right products, and the customer sees why

- **Builder:** matcher tests on made-up products: a word only in the
  description, only in the category name, only in the SKU, only in the name,
  each finds its product. Several words must all match (`pour dripper`). A
  component test shows each row's description under its name.
- **Tester:** on the seed, type each word of the table above. The list shows
  exactly the products in its "Should find" column. Each row shows the
  product's description in smaller, muted text under its name, so the reason
  for a description match is visible. "Tamper 58mm" (no description) shows no
  empty line.
- **Fails if:** any word finds a product not in its row, misses one, or shows
  the inactive "Hand grinder (old model)".

### C-2. The list narrows as you type, at once, with name matches first

- **Builder:** component test: typing `g`, `gr`, `gri` letter by letter
  narrows the rows after each letter, with no button press. `catalogGet` is
  not called again while typing (only the initial page loads). Ranking test:
  name starts with the text > a word in the name starts with it > name contains
  it > SKU > category name > description; alphabetical within each. A
  timing test filters 5,000 made-up products 20 times and asserts the median
  under 50 ms.
- **Tester:** type `gri` one letter at a time; the list changes with each
  letter, no Search press, no visible delay. In DevTools' Network tab, no
  request to `/api/products` goes out while typing. Type `dripper`: "Pour-over
  dripper" is above "Paper filters (100)", though alphabetically it is not.
- **Fails if:** the list waits for Enter or a button, a request goes out per
  keystroke, or a description match ranks above a name match.

### C-3. The page works on a phone

- **Builder:** CSS media query for narrow screens (≤ 600 px): the toolbar
  stacks, the search field is full width, each product row becomes a block
  (name and description, then SKU and category, price on the right). The
  table keeps its roles (explicit `role` attributes, so `display: block` does
  not drop table semantics, `research.md` §7). The input is `type="search"`
  with `enterKeyHint="search"`. E2E test at a 390 × 844 viewport: the page
  does not scroll sideways (`scrollWidth <= innerWidth`), rows are still found
  by role `row`, a search narrows the list.
- **Tester:** in Chrome DevTools device mode (iPhone 12, 390 × 844), or on a
  phone on the same network, open `/products`: no sideways scroll, every
  product's name, description, SKU, category and price can be read, the field
  can be tapped and typed into, the list narrows as on a desktop. Run the
  phone E2E test.
- **Fails if:** anything is cut off or needs a sideways scroll, or the table
  loses its row roles.

### C-4. Empty, wrong and slow cases behave

- **Builder:** component tests with a delayed mock, a failing mock and odd
  input.
- **Tester, on the seed:**
  - `xyz`: no rows, the text "No products match “xyz”.", and the field keeps
    the text.
  - `%` and `_`: no rows and the same message. Today these match everything
    (`fit.md` item 9).
  - Spaces only, or clearing the field (the field's own clear button or
    Escape): the whole list again.
  - Slow: DevTools throttling "Slow 3G", reload: "Loading…" shows, the field
    can be typed into, and the typed text is applied when the list arrives.
  - Error: the E2E test makes `/api/products` fail (Playwright route) and
    sees the error message, with the field still there.
- **Fails if:** any of these shows a wrong list, a blank page, or an
  uncaught error in the console.

### C-5. Case and accents don't matter

- **Builder:** matcher tests: `ESPRESSO`, `éspresso`, `Espresso` all find
  "Espresso beans 1kg"; made-up Croatian product names with `č ć ž š đ` are
  found when typed without them (`đ` folds to `d`, which Unicode
  decomposition does not do by itself), and the other way round.
- **Tester:** on the seed, `ESPRESSO` and `éspresso` find "Espresso beans
  1kg". The seed has no accented names, so only the typed side is seen here.
- **Fails if:** a different case or accent changes the result.

### C-6. The whole catalog is searched, not the first page

- **Builder:** component test with 450 made-up products over three pages of
  200: the page asks for pages 0, 1, 2 (the first, then the rest at once), and
  product 450 is found by its name. A test with a `total` over the cap (below)
  shows the cap notice and asks for no more pages than the cap allows.
- **Tester:** the seed has 11 products, so nothing to see beyond the
  Network tab: one request to `/api/products` with `pageSize=200`.
- **Fails if:** a product after the first page can't be found, or the page
  asks for more pages than the cap.

### C-7. What the search did is announced

- **Builder:** component test: a `role="status"` element reads "3 of 11
  products" after typing, and "No products match …" when empty.
- **Tester:** the count line is visible under the toolbar and updates as you
  type. In DevTools' Accessibility pane, it has role `status`
  (`aria-live="polite"`).
- **Fails if:** the count is missing, wrong, or not a live region.

### C-8. Nothing that worked before breaks

- **Builder:** the existing tests pass, changed only where the placeholder
  text changed (see Allowed). The category dropdown still narrows the list,
  now together with the text (both must match). The Search button stays and
  applies the text at once (Enter does the same), so the old way still works.
  `npm run lint`, `npm run build` pass.
- **Tester:** pick "Grinders" and type `hand`: only "Hand grinder". Run the
  whole E2E suite (`e2e/products.spec.ts`, `e2e/orders.spec.ts`).
- **Fails if:** a test or the build fails, or the dropdown and the text don't
  combine.

## What is built

In `web`, in the product's own structure, in this order:

1. **`src/lib/productSearch.ts`** (C-1, C-2, C-5): pure functions, no React.
   `normalize(text)`: lower case, Unicode NFD with combining marks removed,
   `đ`→`d`. `matchProducts(products, categoryNames, text)`: splits the text
   into words, keeps the products where every word occurs in the name, SKU,
   category name or description, ranks as in C-2, returns the list. Text
   matched literally, so `%` and `_` are plain characters. With
   `src/lib/productSearch.test.ts`, in the style of `src/lib/cart.test.ts`.
2. **Loading the whole catalog** in `src/pages/ProductListPage.tsx` (C-6):
   first page with `pageSize: 200`, then the remaining pages at once, up to
   a cap of 10 pages (2,000 products). Over the cap: the first 2,000 are
   searched and a notice says so. The existing `cancelled` guard stays. The
   categories request gets a `.catch` so a failure leaves category matching
   empty instead of an unhandled rejection (`repos/web/constitution.md:188-190`).
3. **Search as you type** in `ProductListPage.tsx` (C-2, C-4, C-7, C-8): the
   list is `matchProducts(...)` of the loaded catalog, recomputed on every
   change of the text or the category (filtered on the client too, so no
   reload on category change). The Search button and Enter stay. Escape clears
   the field. The count line in a `role="status"` element. The description
   shown under the name. The "No products match" message.
4. **Narrow layout** in `src/index.css` (C-3): one `@media (max-width: 600px)`
   block, the toolbar and table rules as in C-3. Classes on the table so the
   order list's table is not affected.
5. **Tests**: `src/pages/ProductListPage.test.tsx` extended for C-1 to C-8;
   `src/test/api-mock.ts`: `sampleProducts` gets descriptions, plus a helper
   that makes N products over pages. `e2e/products.spec.ts`: one test per seed
   word of the C-1 table, the ranking, the empty and `%` cases, the phone
   viewport test, the failing-API test.

Stack: React 19, TypeScript, Vitest, Testing Library, Playwright, as the repo
has them (`package.json`). Reused: `catalogApi`, `errorMessage`
(`src/api/client.ts`), `formatMoney`, the page's existing structure and
`data-testid="product-row"`.

## What is faked

- **The mobile app.** Nothing is built in `mobile`: the prototype's repo is
  `web`. "Work on a phone" is shown for the web shop in a phone's browser
  only. The app has no search field today (`fit.md`), though its repository
  already takes a query. *Assumption:* the note means both; asked below.
- **Catalog size.** The seed has 11 active products. Load time and memory
  for a large catalog are not shown. The 5,000-product timing test measures
  the filtering only, in Node, not the network load (one request per 200
  products, each with the server's per-product price query). The 2,000 cap is
  a guess until the client says how big the catalog is.
- **Real descriptions.** The seed's descriptions are short and useful. The
  client's real ones may be empty or say nothing of the purpose (`fit.md`
  item 1). Nobody here has seen the live catalog.
- **"What the product is for"** is taken to mean the description and the
  category name. Synonyms, tags or words that are in no product text are not
  handled.
- **Localization.** The repo has no localization mechanism
  (`repos/web/constitution.md:107-110`). New text ("No products match …", the
  count, the placeholder, the cap notice) is hard-coded English like the rest
  of the page. Open from onboarding, not new with this spike.
- **Left out:** the order form's product list (also capped at 100,
  `OrderFormPage.tsx:19`); keeping the search text in the URL; highlighting
  the matched letters; a suggestion dropdown; the dev-env nightly workflow
  (it runs the E2E tests from `main`, which this branch doesn't touch).
- **Server option A** is described, not built.

## Allowed

What the builder may do that it would otherwise stop and ask for:

- Change the files listed under **What is built**, and no others.
- Change the search field's placeholder from "Name or SKU" to "Name, SKU or
  what it's for", and change `e2e/products.spec.ts` and
  `src/pages/ProductListPage.test.tsx` to find the field by it (or by its
  label "Search"). `repos/web/constitution.md:170-174` lists the placeholder
  as one the E2E tests depend on; the old test keeps its steps and asserts,
  only the locator changes.
- Change the request from `pageSize: 100` to paged requests of 200, and the
  existing unit test's expected call with it.
- Filter by category on the client instead of sending `categoryId`.

Not allowed: any new dependency or `package-lock.json` change, any change to
`openapi/` or `src/api/generated/`, any change in another repo, CI, Docker or
nginx files, skipping or deleting a test.
