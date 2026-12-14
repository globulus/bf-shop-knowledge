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

## 5. The SPK-0001 dev stack (catalog-service on :7082 with the seed) still isn't running, although Q4's answer said it would be. How should the builder get the seeded catalog?

At 2026-12-14 ~11:55 a fetch of http://localhost:7082/api/products returned ECONNREFUSED, as did ports 5173, 7080, 7081, 7083, 8080, 8081 and 3000. `docker compose ls -a` lists no projects. web has no compose file, and the dev-env repo isn't readable from this run. Only 5 of the 12 seeded products are known (ids 1, 2, 6, 11 and 12). C-1 needs all 12 to write the link map and run scripts/related-lists.mjs. C-3's check by hand and C-4's e2e run need the stack too.

- Start and seed the dev-env stack and confirm it is up (curl :7082/api/products) before the next build run *(suggested)*
- Give the builder read access to the dev-env repo and permission to run its docker compose up
- Paste the 12 seeded products (id, name, description, category, active, price) into questions.md, so C-1 can be done offline; C-3 by hand and C-4 e2e stay open

**Answer** (the suggestion, taken by globulus, 2026-12-14): Start and seed the dev-env stack and confirm it is up (curl :7082/api/products) before the next build run

## 6. SPK-0001: the seeded dev stack is still not running at the start of this build run, although both Q4 and Q5 were answered with 'start it before the next run'. Should the next run get the catalog some other way?

At 2026-12-14 ~11:56 a fetch of http://localhost:7082/api/products?activeOnly=false&pageSize=200 returned ECONNREFUSED, as did 5173, 7080, 7081, 7083, 8080, 8081 and 3000. `docker compose ls -a` lists no projects. Reads outside the web worktree are refused. Only 5 of the 12 seeded products are known, but C-1 needs all 12 to write related-links.json and run scripts/related-lists.mjs. C-3's check by hand and C-4's e2e run need the running stack. npm test passes 28/28.

- Paste the 12 seeded products (id, name, description, category, active, price) into questions.md, so C-1 can be done offline now; C-3 by hand and C-4 e2e are left for the tester (suggested, since the stack failed to come up twice) *(suggested)*
- Start the stack and check it from the same machine and user the builder runs as (curl :7082/api/products) right before launching the run
- Give the builder read access to the dev-env repo and permission to run its docker compose up

**Answer** (the suggestion, taken by globulus, 2026-12-14): Paste the 12 seeded products (id, name, description, category, active, price) into questions.md, so C-1 can be done offline now; C-3 by hand and C-4 e2e are left for the tester (suggested, since the stack failed to come up twice)

## 7. SPK-0001: Q6's answer says the 12 seeded products would be pasted into questions.md, but questions.md holds no product list. Can you paste them (id, name, description, category id/name, active, price) into questions.md, or make the seeded catalog reachable some other way?

At 2026-12-14 ~11:58, http://localhost:7082/api/products?activeOnly=false&pageSize=200 returned ECONNREFUSED, and `docker compose ls -a` lists no projects. questions.md ends at Q6's answer line, with no product table. Reading other files in the spike folder (research.md) was refused. Only products 1, 2, 6, 11 and 12 are known. C-1 asks whether hand-picked lists are sensible on this catalog, so lists written for an invented catalog would prove nothing.

- Paste the 12 seeded products into questions.md (id, name, description, category, active, price) *(suggested)*
- Start the seeded dev stack and check it from the builder's machine and user right before the run
- Give the builder read access to dev-env's seed/catalog.sql

**Answer** (globulus, 2026-12-14): Give the builder read access to dev-env's seed/catalog.sql

## 8. SPK-0001: Q7's answer gave the builder read access to dev-env's seed/catalog.sql, but this run can't reach it. What is the file's absolute path, and can it be added to the builder's allowed directories? Or can the 12 products be pasted into questions.md instead?

The task input names no dev-env path, and no extra working directory points to it. Read was refused on /Users/Shared/Globuli-bf/worktrees/Shop/code-main/seed/catalog.sql and on /Users/Shared/Globuli-bf/repos/Shop/dev-env/seed/catalog.sql. ls outside the workspace is refused. The knowledge-main dir has no seed file. :7082 returns ECONNREFUSED and docker compose ls -a lists no projects. C-1, the riskiest claim, needs all 12 seeded products. Only ids 1, 2, 6, 11 and 12 are known. This is the fourth run blocked on this.

- Add the dev-env repo (or just its seed/ folder) as an additional working directory of the build run and give its path in the task input *(suggested)*
- Paste the 12 seeded products (id, name, description, category id/name, active, price) into questions.md
- Start the seeded stack and check :7082 from the builder's user right before launching the run

**Answer** (the suggestion, taken by globulus, 2026-12-14): Add the dev-env repo (or just its seed/ folder) as an additional working directory of the build run and give its path in the task input

## 9. SPK-0001: Q8's answer (add the dev-env repo as a working directory and name its path in the task input) didn't reach this run. No dev-env path was in the task input. Can the orchestrator's run config add it, or can someone paste the 12 seeded products straight into questions.md as a table?

At 2026-12-14 ~12:02, :7082 returned ECONNREFUSED and `docker compose ls -a` listed no projects. The only extra working directories were knowledge-main and the run folder. Read was refused on code-main/seed/catalog.sql and repos/Shop/dev-env/seed/catalog.sql, and ls of worktrees/Shop was refused. Q4–Q8 were each answered, but none of the answers changed this run's environment. A direct paste into questions.md is the one option that needs no change to the environment. C-1 can't be judged on made-up products.

- Paste the 12 seeded products (id, name, description, category id/name, active, price) as a table into questions.md *(suggested)*
- Fix the build run's config so the dev-env repo's seed/ folder is an additional working directory, and check that it shows up in the task input before the run is launched
- Close C-1 as untestable in this setup and hand the spike to the tester with C-2/C-3 shown by unit tests only

**Answer** (globulus, 2026-12-14): Read the 12 products from seed/catalog.sql in the dev-env repo, which you can now read. No stack will be running: leave what needs one unchecked and say so in the report.
