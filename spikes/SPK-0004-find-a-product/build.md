# SPK-0004 build report: Find a product

Runs RUN-20261214T122004Z-spike-builder (cut off by a usage limit) and
RUN-20261214T151221Z-spike-builder (resumed). Effort `feature`, tied to `web`,
branch `spike/SPK-0004`.

## What I was asked to do

Build option B of the plan: the web product list loads the whole active
catalog once and narrows it in the browser as the customer types, matching
name, SKU, category name and description, folding case and accents, name
matches first, and usable in a phone-sized browser. Claims C-1 to C-8.

## What I did

Commits on `spike/SPK-0004`:

| Commit | What it shows |
|---|---|
| `28e034d` | `src/lib/productSearch.ts` + tests: the matcher (C-1, C-2, C-5, % and _ of C-4) |
| `36897d6` | `ProductListPage.tsx`, its test, `api-mock.ts`, `index.css`: whole-catalog load, live filtering, count, descriptions, phone layout (C-1 to C-8) |
| `e78096f` | `e2e/products.spec.ts`: E2E tests per claim on the seed |

How it works:

- **Matcher** (`src/lib/productSearch.ts`, no React): `normalize` (lower
  case, NFD with marks removed, `đ`→`d`); `indexProducts` normalizes each
  product's name, SKU, category name and description once; `searchIndex`
  keeps the products where every typed word occurs in one of them (plain
  `includes`, so `%` and `_` are literal) and ranks by the weakest word's
  tier: name starts with it < a word in the name starts with it < name
  contains it < SKU < category < description, then by the sum of the tiers,
  then by name. `matchProducts` is both in one call, as the plan names it.
  The rules are what catalog-service would need for option A.
- **Page** (`src/pages/ProductListPage.tsx`): asks `/api/products?page=0&pageSize=200`,
  then the remaining pages at once, up to 10 pages (2,000 products); past
  that a line says "Only the first 2,000 of N products are searched." A
  failing later page shows the error rather than a silently short list. The
  `cancelled` guard stays. The categories request has a `.catch`. The list is
  recomputed from the loaded catalog on every change of the text or the
  category (category is filtered on the client; no reload). The Search
  button and Enter stay and do nothing more than keep the form from
  submitting, as the list already follows the text. Escape clears the field.
  A `role="status"` `aria-live="polite"` line reads "11 products",
  "2 of 11 products" or "No products match “xyz”.". Each row shows the
  description under the name in a smaller, muted line, none when there is no
  description. The input is `type="search"`, `enterKeyHint="search"`,
  placeholder "Name, SKU or what it's for"; the form has `role="search"`.
- **Phone layout** (`src/index.css`): one `@media (max-width: 600px)` block.
  The toolbar stacks with full-width fields; the product table (class
  `product-table`, so the order list's table is untouched) becomes a block
  per row: a grid of name and description on top, SKU and category below,
  price on the right; the header row is visually hidden but kept for screen
  readers; the table has explicit `role` attributes. The header bar wraps.

## How to install, start and seed it

```sh
npm ci
npm test            # 54 unit and component tests
npm run lint
npm run build
```

On the stack (from the dev-env checkout, with the web image built from this
branch):

```sh
# in dev-env, pointing the web at this worktree:
GLOBULI_REPO_WEB=<this worktree> docker compose up -d --build --wait && ./seed.sh
# back in this worktree:
npx playwright install chromium   # once
E2E_BASE_URL=http://localhost:7080 npm run e2e
```

Then open `http://localhost:7080/products` (no sign-in). For the phone:
Chrome DevTools device mode, iPhone 12 (390 × 844).

Without the stack: `npm run dev` serves the page on :5173 and proxies `/api`
to catalog-service at `localhost:7082`.

## What I found, claim by claim

What I saw myself: unit and component tests (Vitest, jsdom), lint, type-check
and build, and a timing measurement in Node. **No browser and no running
stack** (below). So nothing here was seen on the seeded stack.

| Claim | Seen in this build | Still for the tester |
|---|---|---|
| C-1 purpose words | Every word of the plan's table finds exactly its products on a copy of the seed (unit test). Description shown under the name; none for a product without one (component test). Evidence: `evidence/build/C-1-seed-words.md` | Same words on the seeded stack; the E2E tests |
| C-2 narrows at once, names first | `g`→`gr`→`gri` narrows after each letter, one product request in all; `dripper` puts the name match above the description match; ranking order test. Median 0.46 ms per keystroke on 5,000 products. Evidence: `evidence/build/C-2-filter-timing.md` | DevTools Network tab while typing; how it feels |
| C-3 phone | Only that the markup has the roles, `type="search"` and `enterkeyhint`. **The CSS layout was never rendered.** | All of it: no sideways scroll at 390 px, readable rows, the phone E2E test |
| C-4 empty, wrong, slow | `xyz`, `%`, `_` give no rows, the message and keep the text; spaces only and Escape give the whole list; typing while loading is applied on arrival; a server error and a network failure show a message with the field still there; a failing categories request still lists products | Slow 3G by hand; the console |
| C-5 case and accents | `ESPRESSO`, `éspresso`; made-up Croatian names with č ć ž š đ found both ways | On the seed |
| C-6 whole catalog | 450 products: pages 0, 1, 2 asked, "Product 450" found; total 5,000: pages 0–9 only, and the cap line | One request with `pageSize=200` on the seed |
| C-7 announced | `role="status"`, `aria-live="polite"`, "3 products" → "1 of 3 products" | DevTools Accessibility pane |
| C-8 nothing breaks | All 54 unit tests pass (the 4 existing page tests kept; "searches by text" now expects the paged request and the narrowed row, as Allowed says); lint and build pass; category + text combine with no reload | The whole E2E suite incl. `orders.spec.ts` |

`npx playwright test --list` lists all 20 E2E tests (18 in
`products.spec.ts`, 2 in `orders.spec.ts`); none was run.

## What I couldn't do, and why

- **The stack.** `docker compose … up --build` failed: every base image pull
  was refused (`failed to fetch anonymous token … auth.docker.io …
  Forbidden`). Checking it takes a machine that can pull from Docker Hub.
- **A browser.** Playwright's Chromium is not installed here
  (`Executable doesn't exist at …/chromium_headless_shell-1243/…`);
  installing it downloads from Playwright's CDN, an outside service the plan
  doesn't name, so I didn't. The installed Google Chrome would not start
  inside this run's sandbox (`Failed to create a ProcessSingleton … Operation
  not permitted`). So C-3 (the layout) is unseen, and no E2E test ran.
  I left a script that checks C-1 to C-8 in Chrome against the built page
  with the seed's rows served by Playwright routes, and screenshots the phone
  layout: `/Users/gordan/.globuli-bf/spikes/SPK-0004/runs/04-build/check/browser-check.mjs`
  (`node check/browser-check.mjs <web worktree> <out dir>` after `npm run
  build`). It never ran to the end; treat it as untested.
- **The mobile app.** The answer to question 2 is "both the web shop on a
  phone and the mobile app". The plan builds `web` only and lists the app as
  faked, and this spike's repo is `web`. Nothing was built in `mobile`: its
  Products tab still has no search. The matcher's rules (fields, folding,
  `đ`→`d`, ranking) are what a Dart port would follow; the app loads one page
  of 50 today, so it would need the same whole-catalog load or option A.

## Decisions and why

- **Ranking for several words** isn't in the plan: a product ranks by its
  weakest word's tier, then by the sum of tiers, then by name. So
  `pour dripper` puts "Pour-over dripper" (both in the name) above "Paper
  filters (100)" (both in the description).
- **Index once, match per keystroke**: normalization runs when the catalog
  or the categories load, not per keystroke.
- **A failed later page is an error**, not a partial list: a short list
  would silently miss products, which is the thing C-6 guards against.
- **Search button and Enter** keep the form from submitting and nothing else;
  the text is already applied as typed. On a phone the keyboard stays open
  after Enter; hiding it would be a small follow-up.
- **"No products found."** stays for a category with no products and no
  text; "No products match “…”." is used when text was typed.
- **Hard-coded English** for the new text, as the plan says (no localization
  mechanism in the repo).
- **`role="search"`** on the form: not in the plan, a landmark for screen
  readers; changes nothing the tests find.

## Notes for whoever takes it over

- The cap of 2,000 is twice the client's "under 1,000" (question 3).
- The load cost (one request per 200 products, each page with
  catalog-service's per-product price query) is unmeasured.
- The order form's product list is still capped at 100 (`OrderFormPage.tsx:19`),
  left out by the plan.
- The dev-env nightly runs the E2E tests from `main`; when this is taken
  over, the placeholder change and the new tests go there together.
