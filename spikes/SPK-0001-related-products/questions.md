# SPK-0001: questions and answers

## 1. Where should related products show: as a block on the order form under the products already chosen, or on a page of their own for each product (which the web shop doesn't have yet)?

The note says 'on each product'. The web has no product page, and the cart only exists on the order form. A product page also needs a cart that keeps its contents across pages. The plan builds the order-form block for now.

- On the order form, under the products already chosen (planned for the spike) *(suggested)*
- On a new page for each product, with a cart shared between pages
- Both

**Answer** (the suggestion, taken by globulus, 2026-12-14): On the order form, under the products already chosen (planned for the spike)

## 2. Should related products be things that go with the product (grinder → beans) or alternatives to it (grinder → another grinder)?

The note's aim is bigger orders. The research credits complements with that, and alternatives with helping people choose. This decides whether 'same category', which costs almost nothing, is good enough. The plan assumes complements.

- Things that go with it (complements) *(suggested)*
- Alternatives
- Both, in separate lists

**Answer** (the suggestion, taken by globulus, 2026-12-14): Things that go with it (complements)

## 3. How many products does the real catalog have, and would the shop's staff keep a list of related products by hand for each one (in the database, since there is no admin screen)?

Hand-picked links work for a dozen products. For hundreds, rules per category or bought-together data would be needed. This decides what the report suggests building for real.

- Under ~100 products; staff keep the links by hand *(suggested)*
- More; links must come from rules or order history
- Not known yet

**Answer** (the suggestion, taken by globulus, 2026-12-14): Under ~100 products; staff keep the links by hand

## 4. How should the builder see the seeded catalog for SPK-0001's C-1? Neither the dev-env repo's seed/catalog.sql nor a running dev stack is reachable from this run.

The plan has the builder write related-links.json from the seed's 12 product names and descriptions, then run scripts/related-lists.mjs against the seeded catalog-service (:7082). In this run, reads outside the web worktree and the spike folder were refused. Nothing listens on :7082, `docker compose ls -a` lists no projects, and the plan forbids touching the dev environment. Everything else is built and committed (b52e21e, 6ab2ff4).

- Start and seed the dev-env stack before the next build run (also enables the C-3 check by hand and the e2e run for C-4) *(suggested)*
- Give the builder read access to the dev-env repo (seed/catalog.sql) and a way to start the stack with docker compose
- Paste the 12 seeded products (id, name, category, active, price) into the spike's questions.md

**Answer** (the suggestion, taken by globulus, 2026-12-14): Start and seed the dev-env stack before the next build run (also enables the C-3 check by hand and the e2e run for C-4)
