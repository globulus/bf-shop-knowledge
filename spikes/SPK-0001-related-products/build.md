# SPK-0001 build report: Related products (sketch, tied to `web`)

Run: RUN-20261214T111247Z-spike-builder. Branch `spike/SPK-0001`.

## What I was asked

Build the plan's prototype at effort `sketch`. Q9's answer: read the 12
seeded products from dev-env's `seed/catalog.sql`; no stack will run, so leave
what needs one unchecked and say so.

## What I did

Earlier runs (b52e21e, 6ab2ff4) built `relatedFor()`, the "Goes well with"
block on the order form, its component tests and the C-1 script. They left
the link map with only the dripper's two trap links. This run:

1. Read `code-main/seed/catalog.sql` (12 products, 4 categories, prices).
2. **a9c14f7**: wrote `src/lib/related-links.json` for all 12 products, at
   most 3 links each. Added a unit test that runs the real map over the
   seed's orderable set (1–10). It shows that 11 (inactive) and 12 (no price)
   are never offered, and that the dripper shows only filter beans.
3. **cf7504c**: gave `scripts/related-lists.mjs` a `--seed <file>` mode that
   parses the seed SQL, because the API at :7082 was still down (checked:
   ECONNREFUSED). The API mode is unchanged.
4. Ran the script and wrote its output, plus my reason for each link, to
   `evidence/lists.md` in this run folder.

## Claims

- **C-1, lists built, not yet judged.** `evidence/lists.md` holds both lists
  per product, with the "sensible?" columns empty for the person to fill.
  My own read as the builder is not the person's judgement the claim asks for:
  - Hand-picked lists are complements for all 10 orderable products.
    Products 1, 2, 4, 5, 6, 7 and 10 are clearly sensible. Product 3 (decaf)
    is generic. Products 8 (milk jug) and 9 (tamper) are weak, because the
    seed has no espresso machine for them to go with.
  - Same category gives substitutes for beans, grinders and brewers (1–7).
    For Accessories (8–10) it gives a mixed bag, because that category is
    heterogeneous. It shows the inactive old grinder for 4 and 5, and the
    unpriced filters for 6 and 7, if not filtered.
  - The dripper's best complement (paper filters) has no price in the seed,
    so the dripper shows just one item.
- **C-2, holds (unit tests).** `src/lib/related.test.ts`: the trap links are
  dropped, both with a hand-made map and with the real map.
- **C-3, holds in the component test only.** `OrderFormPage.test.tsx`
  ("adds a related product to the order in one click") shows the quantity 1,
  the total changing, the "Added …" status and the block going away.
  **Not checked by hand**: no stack was running, so there is no screenshot.
- **C-4, partly.** The existing unit tests pass unedited. `git diff 38105a3`
  over `src/` and `e2e/` shows only additions, and no e2e file changed. The
  empty-cart test shows no block. **`e2e/orders.spec.ts` not run**: it needs
  the stack.

Checks run: `npm test` 29/29 passed; `npm run lint` clean; `npm run build` OK.

## Left for the tester (needs the seeded dev stack)

- Mark the two "sensible?" columns of `evidence/lists.md` (C-1). It holds if
  at least 8 of the 10 hand-picked lists are sensible and beat same category
  on most.
- C-3 by hand: start the dev-env stack, run `npm run dev` in web, open
  `/orders/new`, set Hand grinder to 1, and see Filter beans, Espresso beans
  and Pour-over dripper under "Goes well with". Click "Add" on one and check
  that its quantity shows 1, the total rises and it leaves the block. Take a
  screenshot.
- C-4: `npm run e2e` (Playwright, needs the stack).
- To re-run C-1 against the live API: `node scripts/related-lists.mjs
  http://localhost:7082`.

## How to install and run (web worktree)

    npm install
    npm test
    node scripts/related-lists.mjs --seed <dev-env>/seed/catalog.sql
    npm run dev          # needs catalog- and orders-service from dev-env

## Decisions

- The stale link 6 → 11 stays in the map on purpose. It is the plan's C-2 trap,
  and it shows how links rot. It costs the dripper a slot.
- Links for 11 and 12 are in the map though they can't be in a cart. That way
  the C-1 table is complete for all 12.
- The reasons for each link are in the evidence, not in the JSON. The plan's
  allowed files hold no place for them, and JSON has no comments.
- The evidence is in this run folder. The plan's `evidence/` has no allowed
  place in `web`.
