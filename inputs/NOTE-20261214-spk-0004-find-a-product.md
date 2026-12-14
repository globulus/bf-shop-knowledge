---
date: 2026-12-14
type: document
language: en
client_people: []
our_people:
  - "globulus"
corrects: null
---

# Find a product (from spike SPK-0004)

A research spike tried this idea before anything was planned: on this product, in `web`, at effort `feature`. Everything of it is in `spikes/SPK-0004-find-a-product/`.

How to read this note:

- **What was asked** and **Decided** are what people said. Requirements come from these.
- **Assumed** is what the spike's agents suggested and nobody put in their own words. Treat each as a gap that is still open, with a suggestion.
- **What the spike found** says what is possible, what it takes and what is not settled. It is evidence, never a wish: what the prototype happens to do is no requirement, and its look is no design, unless What was asked or Decided says so.
- Requirements that cite this note have code to start from: Globuli hands the prototype to their planner (D-1001). Keep the note among their `sources`.

## What was asked

`spikes/SPK-0004-find-a-product/notes/note-1.md`:

> The product list is getting long. Customers should be able to type a few letters and see only the products that match, by name or by what the product is for. It has to work on a phone too.

## Decided

Nothing beyond what was asked.

## Assumed

- When customers search 'by what the product is for', which product text should their words be matched against? Suggested: The product's description and its category (e.g. 'brewing', 'for espresso')
- Does 'it has to work on a phone' mean the web shop opened in a phone's browser, the mobile app, or both? Suggested: Both the web shop on a phone and the mobile app
- About how many products are in the shop now, and how many do you expect in a year or two? Suggested: Under 1,000
- Are product names and descriptions filled in on the live shop, and in which language? Do customers type without accents (e.g. 'cevapi' for 'ćevapi')? Suggested: Descriptions are filled in, mixed Croatian and English; ignore accents

## What the spike found

## SPK-0004 report: Find a product

Mode `report`, effort `feature`, tied to the product (prototype repo `web`).
Written by RUN-20261214T152344Z-spike-planner. It rests on `plan.md`,
`questions.md`, `build.md`, `tests.md`, `review.md`, `files.md` and
`prototype.patch`.

### Answer

The plan asked: can a customer on the web shop narrow the product list as they
type, by name or by what the product is for, on a phone as well as a desktop,
with the catalog API as it is today? **Yes.** On the seeded stack, the list
narrows with every letter, with no request while typing. Words that occur only
in a description or a category name find the right products. Name matches come
first. The page fits a 390 px and a 320 px phone screen. No API, migration or
dependency changed. All of this is done in the browser, which works for the
client's "under 1,000" products (answer 3). The **mobile app** was not built or
tried, although answer 2 says the client wants search there too. So the app
part is still open.

### What was shown

All eight claims were checked by the tester on the seeded slot-1 stack, in
Chrome, at commit `e78096f` (`tests.md`). E2E 20/20, unit 54/54, lint and
build pass (`tests.md:64-67`).

| Claim | Result | What shows it |
|---|---|---|
| C-1 Purpose words find the right products, and the customer sees why | holds | Each seed word of the plan's table found exactly its products. The inactive "Hand grinder (old model)" never showed. The description shows in smaller, muted text under the name, and there is no empty line when a product has none. `tests.md:17`; `evidence/C-1-brewing.png`, `evidence/C-1-descriptions-full-list.png`; unit test `evidence/build/C-1-seed-words.md` |
| C-2 Narrows as you type, at once, name matches first | holds | `g` → `gr` → `gri` narrowed after each letter. The Network tab shows only the first load. "Pour-over dripper" ranks above "Paper filters (100)". Filtering 5,000 made-up products took a median of 0.46 ms per keystroke (in Node). `tests.md:18`; `evidence/C-2-gri-narrowed.png`, `evidence/C-2-dripper-name-first.png`, `evidence/build/C-2-filter-timing.md` |
| C-3 Works on a phone | holds, in a phone-sized browser | At 390 × 844 and 320 × 640: `scrollWidth` equals `innerWidth`, rows are readable, table roles are kept, and `burr` narrows the list. The phone E2E test passed. `tests.md:19`; `evidence/C-3-phone-390-full-list.png`, `evidence/C-3-phone-390-burr.png` |
| C-4 Empty, wrong and slow cases behave | holds | `xyz`, `%` and `_` gave no rows and the message. Spaces only and Escape gave the whole list back. On Slow 3G, text typed while loading was applied when the list arrived. A 500 and a network failure each showed a message, and the field stayed. The console had no errors. `tests.md:20`; `evidence/C-4-xyz-no-match.png`, `evidence/C-4-slow3g-typed-while-loading.png`, `evidence/C-4-api-500-error.png` |
| C-5 Case and accents don't matter | holds | `ESPRESSO`, `éspresso` and `ĐRIPPER` found their products. The tester's own accented product, typed without accents (`dzezva stednjak`), was found. `tests.md:21`; `evidence/C-5-espresso-accent.png` |
| C-6 The whole catalog is searched | holds | The tester served their own 437-product catalog to the real page: pages 0–2 were asked for and the 437th product was found. With 7,500 products, exactly pages 0–9 were asked for and the cap line showed. `tests.md:22`; `evidence/C-6-437-products-last-found.png` |
| C-7 What the search did is announced | holds | The accessibility tree has `status`, `live="polite"`, and the text follows every change. `tests.md:23`; `evidence/C-7-status-1-of-11.png` |
| C-8 Nothing that worked before breaks | holds | "Grinders" plus `hand` shows Hand grinder only. Changing the category sends no request. The whole E2E suite (including orders) passes. `tests.md:24`; `evidence/C-8-grinders-hand.png` |

### What was not

- **The mobile app.** Nothing was built in `mobile`. Its Products tab still has
  no search, and it loads one page of 50 (`fit.md:38`). The plan faked the app
  (`plan.md:225-228`), but answer 2 asks for it. Nobody looked at search in the
  app.
- **Load cost of a real catalog.** The seed has 11 products, so one request was
  enough. The 437 and 7,500 catalogs were served in the browser by a fetch
  override, not by catalog-service. Nobody measured how long the server's
  paged load takes with its per-product price query (N+1, `fit.md:34`).
- **Paging that skips or repeats products (review F-01).** The page asks for
  pages 1..n all at once, as offset pages (`review.md:30-41`). catalog-service
  sorts by `name` alone (`catalog-service`
  `service/CatalogService.java:42`), and product names are not unique (`V1__init.sql:10`,
  only `sku` is `unique`). When two products have the same name and fall
  either side of a 200-product boundary, one can be listed twice and the other
  not at all. A product added or deactivated during the load can do the same.
  This needs more than 200 products, so neither the seed nor the tests could
  show it. I read the sort order myself. The failure itself was not seen.
- **Repaint at the cap.** With 2,000 products and 4× CPU throttling, one
  keystroke that brings back the whole list took about 160 ms. The page draws
  every matching row (`tests.md:32-37`). At the client's size and on the seed,
  this was not noticeable.
- **A real phone.** Only Chrome's device mode was used. Two things were not
  checked. First, iOS Safari zooms in on a field under 16 px when it gets
  focus, and this field is 13.6 px. Second, the keyboard stays open after
  Enter (`tests.md:47-49,83`; `review.md:47-50`).
- **Real descriptions.** The client says descriptions are filled in, in mixed
  Croatian and English (answer 4). Nobody here has seen the live catalog, and
  matching by purpose only works as well as those descriptions do.
- **Cosmetic points.**
  - The count has no thousands separator ("2000 products"), but the cap line
    has one ("2,000").
  - With a category picked, the "No products match" message doesn't name the
    category.
  - If the categories request fails, category words silently find nothing.
  - The live region speaks on every keystroke.
  - The field's own × button was not clicked. Escape was.

  Sources: `tests.md:38-46,84`; `review.md:42-54`.
- **Left out by the plan.**
  - The order form's product list, still capped at 100.
  - The search text in the URL.
  - Highlighting the matched letters.
  - Suggestions.
  - Localization: there is no mechanism, so the new text is hard-coded
    English (`plan.md:240-247`).
- **Option A (server-side search)** was described in the plan, not built.

### What it would take

To build it for real, for the web shop:

- **Take over as they are** (`files.md`, the reviewer agrees):
  `src/lib/productSearch.ts` and its tests, `src/test/api-mock.ts`, and
  `src/pages/ProductListPage.test.tsx`.
- **Take over, now proven in the browser:** `ProductListPage.tsx`,
  `src/index.css` and `e2e/products.spec.ts`. `files.md` marks these three
  `needs work`, because only a real browser and the stack could check them.
  The tester has done that check since (C-3, E2E 20/20). Left to do:
  - Fix F-01. Either catalog-service sorts by `name, id`, which is a small
    change in another repo, or the page drops duplicate products by `id`. The
    first fixes skipping as well. The second only hides the duplicates.
  - Set the search field to at least 16 px on phones, so that iOS doesn't zoom.
  - The cosmetic wording points above.
- **Change the dev-env nightly in the same change.** It runs the E2E tests
  from `main` and finds the field by its old placeholder "Name or SKU"
  (`fit.md:71-76`).
- **The mobile app, as its own work.**
  1. Add a search field to the Products tab.
  2. Load the whole active catalog, as the web does. Today it loads one page
     of 50.
  3. Port the matcher's rules to Dart: fields, folding including `đ`→`d`,
     ranking, literal `%` and `_`. `productSearch.test.ts` is the list of
     cases to port.
  4. Guard against stale loads. The app's `FutureBuilder` has none
     (`fit.md:114-118`).
- **Risks left:**
  - Catalog growth past about 2,000 products. Search then has to move to
    catalog-service (option A). That means a migration for accent folding,
    escaping `%`/`_`, and the same ranking. The matcher's rules carry over
    unchanged.
  - The unmeasured load time with the price query per product.
  - Descriptions on the live shop that don't say what a product is for.

### What to decide

1. **Search in the mobile app.** Answer 2 wants it, and this spike didn't
   build it. *Suggestion:* plan it as a separate requirement and work item,
   with the same matching rules as the web, after the web part.
2. **Whether the web part becomes a requirement now.** No FR covers product
   search (`fit.md:43-45`). *Suggestion:* write one from C-1 to C-8 and build
   from this prototype, with F-01 fixed by a stable server sort.
3. **The order form's product list.** It is still capped at 100 and has no
   filter. *Suggestion:* leave it out unless staff or customers ask. The note
   names only the product list.
4. **Matching only on product text, with no tags or synonyms.** The client
   chose this in answer 1. *Suggestion:* keep it, and look at what customers
   search for once it is live.
