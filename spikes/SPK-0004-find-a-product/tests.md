# SPK-0004 test report: Find a product

Run RUN-20261214T151530Z-spike-tester, effort `feature`, branch `spike/SPK-0004`
at `e78096f`. Tested on the slot-1 stack Globuli started from this worktree
(`http://localhost:7080`, seeded: 12 products, 11 active, 4 categories), in the
run's Chrome via DevTools, as the customer (no sign-in).

## What I was asked to do

Check claims C-1 to C-8 of the plan the way the plan says each is proven, try
to break them, screenshot each, and report.

## Claims

| Claim | Result | What I did | What I saw |
|---|---|---|---|
| C-1 Purpose words find the right products, and the customer sees why | holds | Typed each seed word into the field, one at a time, clearing with Escape between: `brewing`, `burr`, `timer`, `ethiopia`, `dripper`, `grinder`. Also `old model` (the inactive product's name). Read each row's cell styles. | `brewing` → French press 8 cup, Paper filters (100), Pour-over dripper. `burr` → Electric grinder, Hand grinder. `timer` → Coffee scale. `ethiopia` → Filter beans 250g. `dripper` → Pour-over dripper, Paper filters (100). `grinder` → Electric grinder, Hand grinder. "Hand grinder (old model)" never shown; `old model` → "No products match “old model”.". Description is a `span.product-description` under the name, 13.6 px in grey `rgb(107,107,107)` against the 16 px name; Tamper 58mm's cell holds only its name, no empty line. `C-1-brewing.png`, `C-1-descriptions-full-list.png` |
| C-2 Narrows as you type, at once, name matches first | holds | Typed `g`, `r`, `i` as separate keystrokes, read the list after each; then DevTools Network (fetch/XHR) after all the typing of C-1, C-2, C-4, C-5, C-8. Typed `dripper`. | `g` → 10 of 11, `gr` → 2 (Electric grinder, Hand grinder), `gri` → the same 2 (nothing more in the seed to drop). No button press. Network: only the load's `GET /api/categories` and `GET /api/products?page=0&pageSize=200`, nothing while typing or changing the category. `dripper`: Pour-over dripper above Paper filters (100). `C-2-gri-narrowed.png`, `C-2-dripper-name-first.png` |
| C-3 Works on a phone | holds | DevTools emulation 390 × 844, DPR 3, mobile + touch; reloaded; measured `scrollWidth` and any element past the right edge; read the a11y tree; tapped the field and typed `burr`; typed a 58-character unbroken word; repeated at 320 × 640. Ran the phone E2E test. | `scrollWidth` 390 = `innerWidth`, no element past either edge; same at 320. Toolbar stacked, field 358 px wide (full width). Each row a grid block: name bold, description under it, SKU and category below, price on the right; all readable (screenshot). The a11y tree keeps `table`, `rowgroup`, 12 `row`s, `columnheader`s. Field has `enterkeyhint="search"`. `burr` narrows to 2 as on desktop; the long word still no sideways scroll. E2E "on a phone › fits the screen and still searches" passed. `C-3-phone-390-full-list.png`, `C-3-phone-390-burr.png` |
| C-4 Empty, wrong and slow cases | holds | Typed `xyz`, pressed Enter; `%`; `_`; three spaces; Escape. Slow 3G + reload ignoring cache, focused the field during "Loading…" and typed `burr`, with a MutationObserver logging the page. Made `/api/products` answer 500, and separately rejected the fetch (network failure) for products and categories, and only categories with 503 (fetch overridden by an init script). Console after each. Ran the E2E failing-catalog test. | `xyz`: 0 rows, "No products match “xyz”.", text kept, Enter changes nothing and doesn't reload. `%`, `_`: 0 rows, same message. Spaces only: "11 products", all rows. Escape: field empty, all 11. Slow 3G: at 11,815 ms page still "Loading…" with `burr` in the field; at 11,880 ms the list arrived as "2 of 11 products" (the two grinders). 500: the server's message under the toolbar, field still there. Network failure: "Could not load products.", field still there. Categories only failing: all 11 products listed, category column empty. Console: no errors or warnings in any case (only Chrome's "form field should have an id or name" issues). `C-4-xyz-no-match.png`, `C-4-slow3g-typed-while-loading.png`, `C-4-api-500-error.png` |
| C-5 Case and accents don't matter | holds | Typed `ESPRESSO`, `éspresso`, and `ĐRIPPER` (đ folding, upper case). | `ESPRESSO` and `éspresso` → Espresso beans 1kg only. `ĐRIPPER` → Pour-over dripper, Paper filters (100). The other direction (accented product, plain typing) is in C-6's check below: `dzezva stednjak` found "Džezva bakrena … štednjaku". `C-5-espresso-accent.png` |
| C-6 The whole catalog is searched | holds | Seed: Network tab. Beyond the seed, my own data the builder didn't use, served in the browser by an init script overriding `fetch` for `/api/products` (the real page code runs): 437 products, the last "Džezva bakrena" with description "Za tursku kavu na štednjaku."; then 7,500 products. | Seed: one request, `page=0&pageSize=200`. 437: pages 0, 1, 2 asked, "437 products", typing `dzezva stednjak` finds the 437th product (page 3), no further requests. 7,500: exactly pages 0–9 asked, 2,000 rows, "Only the first 2,000 of 7,500 products are searched." `C-6-437-products-last-found.png` |
| C-7 What the search did is announced | holds | Read the a11y tree (DevTools snapshot) and the line while typing. | Node `status atomic live="polite"`, visible under the toolbar; "11 products" → "3 of 11 products" (`brewing`) → "1 of 11 products" (`jug`) → "No products match “xyz”."; follows every change. `C-7-status-1-of-11.png` |
| C-8 Nothing that worked before breaks | holds | Picked "Grinders", typed `hand`; switched to "Coffee". Clicked Search with `jug`. Ran the whole E2E suite, `npm test`, `npm run lint`, `npm run build`. | Grinders + `hand` → only Hand grinder; Coffee + `hand` → none; no request on category change. Search button: list stays "Milk jug", no navigation, no request. E2E: 20 passed (18 products, 2 orders). Unit: 54 passed. Lint clean. Build passes. `C-8-grinders-hand.png` |

## Beyond the claims

- **The mobile app.** The answer to question 2 is "Both the web shop on a
  phone and the mobile app". The plan lists the app as faked, so it is no
  fault here, but the spike's "Yes" covers the web shop in a phone's browser
  only; the app's search is still unbuilt and unproven.
- **Typing with a large catalog.** With 2,000 loaded products (all rows on the
  page), a keystroke to the next painted frame took 9–42 ms unthrottled; with
  DevTools CPU 4× slowdown, a single Backspace that brings back 1,271 or 2,000
  rows took about 160 ms. Noticeable on a slow phone at the cap, not at the
  client's "under 1,000" (question 3) or on the seed. The page renders every
  matching row; there is no paging or virtualising of the list.
- **Count wording (cosmetic).** The status line prints "2000 products" /
  "139 of 2000 products" without a thousands separator, while the cap line
  says "2,000". With text that matches everything (`item `), it says
  "2000 of 2000 products".
- **Category + text message (cosmetic).** With "Coffee" picked and `hand`
  typed, it says "No products match “hand”." though `hand` does match a
  product in another category; the message doesn't mention the category.
- **Categories failing** leaves the category column empty and category words
  (`brewing`) silently finding nothing; the plan chose this.
- **iOS zoom on focus** not checked: the search input's font is 13.6 px
  (unchanged by this spike), which iOS Safari zooms into on focus. Chrome's
  device emulation can't show it; no real iPhone was used.
- The seed's "Paper filters (100)" shows "—" for the price; it is so on the
  stack's data, not from this spike.
- The stack was the one Globuli started from the worktree at `e78096f`; I
  changed no code, so what I tested is what is on the branch.

## How it was run

- Stack: already up on slot 1 (`http://localhost:7080`), seeded; not started
  or stopped by me. The builder's `docker compose … && ./seed.sh` and
  `npx playwright install` were not needed and not tried.
- Browser: the run's Chrome via DevTools; viewport emulation
  `390x844x3,mobile,touch` and `320x640x2,mobile,touch`; network "Slow 3G";
  CPU throttling 4×; fetch overrides by navigation init scripts for the error
  and large-catalog checks. All emulation reset at the end.
- `npm run e2e` → 20 passed (4.3 s).
- `npm test` → 6 files, 54 tests passed.
- `npm run lint` → clean.
- `npm run build` → `tsc -b && vite build` passed.
- `curl` to the stack was refused by the run's permissions; the API was read
  through the page instead.
- No tests of my own written to `spike-tests/`: every claim had something a
  user could use, checked in the browser.

## Decisions

- C-6 beyond one page can't be seen on an 11-product seed, so I served my own
  437- and 7,500-product catalogs to the real page through a fetch override in
  the browser, rather than a unit test, to see it as a user would.
- The cosmetic items above are not findings: every claim holds and none gets
  in a claim's way.

## What I couldn't do

- A real phone (iOS Safari zoom, keyboard behaviour after Enter).
- The field's own clear button (×) was not clicked; Escape was.
