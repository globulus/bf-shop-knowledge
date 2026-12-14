# SPK-0004 "Find a product": code review

Run RUN-20261214T152154Z-spike-reviewer. Reviewed `git diff 38105a3...HEAD`
(7 files, +880/−54) against the plan. As my role says, I ran nothing:
no tests, no build, no browser. Everything below comes from reading the code.
I could not read the seed (`seed/catalog.sql`) or catalog-service. Both are
outside the workspace and access was refused. Where a point depends on them,
I say so.

## What I was asked to do

Say how close the prototype is to code the product would merge. Look for faults
that would show up in use, and check the builder's file marks.

## In short

The prototype is close. The matcher (`src/lib/productSearch.ts`) is small, pure,
correct for the claims and well tested. A real build could take it as it is.
The page change is clean and follows the existing structure. It reuses
`catalogApi`, `errorMessage`, `formatMoney` and `data-testid="product-row"`,
and keeps the `cancelled` guard. It stays inside what the plan allows: no
dependency, API, generated-code or CI change. What it lacks is proof outside
jsdom. The E2E suite and the phone layout have never run. The builder says so
and marks those files `needs work`, and I agree with every mark. I found no
fault that makes a claim untrue. One assumption about the server's paging is
hidden, so it is listed below (F-01).

## What is wrong

1. **Pages are fetched in parallel, and the code assumes the server keeps a
   stable order** (`src/pages/ProductListPage.tsx:22-31`). Pages 1..n are
   offset pages, requested all at once after page 0. Suppose catalog-service
   sorts by a column with ties (for example name), or doesn't sort at all.
   Then Postgres can return a product on two pages and leave another out.
   Products are also added or deactivated between requests. When that happens,
   a product can't be found, and React warns about duplicate `key={p.id}`
   (line 157). With the seed's 11 products everything fits in one page, so
   neither the tester nor the tests can see this. I could not read
   `CatalogService.java` to check its `ORDER BY`. Fix: sort by id on the server
   (or check that it already does), and/or drop duplicates by `id` on the
   client. → F-01 (medium, low confidence).
2. **The empty message ignores the category** (`ProductListPage.tsx:90-91`).
   Pick "Grinders" and type `free`. The page says "No products match “free”.",
   although "Free sample" exists in Coffee. This is a small UX point, not a
   fault against the plan. C-4 only covers text. It belongs in the report, not
   the findings.
3. **The Search button and Enter do nothing now** (`ProductListPage.tsx:78-80`).
   They only stop the form from submitting. That is enough for C-8 ("applies
   the text at once"), because the text is already applied. On a phone, Enter
   leaves the keyboard open. A real build might blur the field on submit.
4. **The live region speaks on every keystroke** (`ProductListPage.tsx:131`).
   It is `polite`, so it doesn't interrupt, but fast typing queues several
   announcements. A real build might debounce the status text. This is not a
   finding.
5. **The phone CSS has never been rendered** (`src/index.css:165-254`). It
   reads as correct. The 3-column grid puts the name over SKU and category,
   with the price in a column of its own. The header is visually hidden but
   still read by screen readers. The toolbar stacks, and `min-width: 0`
   overrides the desktop `16rem`. `.product-table` keeps the order table
   unaffected. One harmless quirk: the hidden `thead tr` also gets
   `display: grid`. Only a render at 390×844 (C-3) can confirm there is no
   sideways scroll from the header nav or long SKUs. Long SKUs carry
   `overflow-wrap: anywhere`, which should handle them.
6. **E2E expectations rest on the seed's text.** I checked each list in
   `e2e/products.spec.ts` against the seed as mirrored in
   `productSearch.test.ts:13-25`. `g` matches 10 of 11 (only the tamper is
   missed). `gr` and `gri` match the two grinders. `brewing`, `burr`, `timer`,
   `ethiopia`, `dripper` and `grinder` give exactly the plan's lists in the
   expected order. Whether that mirror matches `seed/catalog.sql`, I could not
   check. Playwright runs Chromium only (`playwright.config.ts:17`), so
   `isMobile: true` is valid.

## What can be taken over

- **`src/lib/productSearch.ts`: ready.** The tiers, the "weakest word, then
  total, then name" ordering, the folding (NFD, marks removed, `đ`→`d`) and
  literal matching are all clear and portable to catalog-service. Missing for
  option A: the SQL/collation version of `normalize`, and a decision on whether
  the "word start" rule counts digits as word characters (it does here).
- **`src/lib/productSearch.test.ts`: ready.** It covers each field, all-words
  matching, every seed word, the full ranking ladder, case and accents both
  ways, `%`/`_`, blank text, and the timing. The 50 ms median in Node is a
  loose bound on purpose, and that is fine.
- **`src/test/api-mock.ts`: ready.** `pagedProducts` behaves like the server's
  paging.
- **`src/pages/ProductListPage.test.tsx`: ready.** It covers C-1 to C-8,
  including the delayed load, the rejected fetch, the categories failure,
  three pages and the cap. Existing tests keep their asserts. Only the locator
  and the expected request changed, as the plan allows.
- **`src/pages/ProductListPage.tsx`: needs work.** The logic is sound. Missing:
  a check in a real browser, a decision on F-01, and localization of the new
  strings. The repo has no localization mechanism, so this is not new.
  Past roughly 2,000 products, option A replaces the loading part. The
  rendering and matching parts stay.
- **`src/index.css`: needs work.** Missing: a check at 390×844.
- **`e2e/products.spec.ts`: needs work.** It is well aimed (one test per claim,
  names read without their descriptions, network check while typing), but it
  has never run against the seeded stack.

## Decisions

- I left the file marks unchanged and agree with all seven.
- F-01 is a finding rather than a report note because the seed can't show it,
  so whoever takes over would not see it. It is medium (data can silently go
  missing from search results, but no PRD requirement is stated) and low
  confidence, because I couldn't read the server's sort order.

## What I couldn't do

I couldn't read the seed, catalog-service or the web constitution (outside the
workspace, access refused). I ran no tests, lint, build or browser, as my role
requires.
