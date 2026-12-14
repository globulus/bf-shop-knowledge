# SPK-0001 build — RUN-20261214T105232Z-spike-builder

## Asked

Build the sketch prototype of SPK-0001 "Related products" in `web` on
`spike/SPK-0001`. Per the plan: the link map and `relatedFor` (C-1, C-2), the C-1
script, the "Goes well with" block on the order form (C-3, C-4), and a check by
hand on the dev stack.

## Done

- `src/lib/related.ts`: `relatedFor(productIds, orderable, map?)`. It merges the
  links of the cart's products, keeps link order, drops products already in the
  cart and products not in the form's orderable list, and caps the result at 4.
- `src/lib/related.test.ts`: 5 unit tests. They cover C-2's traps (dripper 6 → 12
  unpriced, 11 inactive: nothing shown), link order, merging and de-duplication,
  the cap, and an empty cart.
- `src/lib/related-links.json`: holds **only** `"6": [12, 11]`, the two trap
  links the plan itself names. The rest of the map is **not written** (see below).
- `src/pages/OrderFormPage.tsx`: a `<section aria-labelledby>` with an `<h2>`
  "Goes well with" between the table and the total. Each row has the name, the
  price (`formatMoney`) and an "Add" button (`aria-label="Add <name>"`) calling
  `setQuantity(c, id, 1)`. A `role="status"` paragraph is always present and
  says "Added <name>". The block is hidden when the list is empty, and the page
  makes no new fetch. Existing labels and test IDs are unchanged. The status
  line is visible, because `index.css` has no visually-hidden class and isn't
  in the plan's file list.
- `src/pages/OrderFormPage.test.tsx`: 2 new tests, with the existing tests left
  untouched. They mock `related-links.json` to `{ "2": [3, 1] }` against the
  existing `sampleProducts`. With an empty cart there is no block and the
  status is empty. With the grinder at 1 the block shows the beans and not the
  unpriced sample. Clicking "Add" sets the beans to 1, the total goes to
  €82.90, the status says "Added Espresso beans 1kg" and the block goes away.
- `scripts/related-lists.mjs`: prints the C-1 side-by-side table, with blank
  columns for a person to mark each list sensible or not.

Commits: `b52e21e`, `6ab2ff4`.

## Evidence

- `npx vitest run`: 6 files, 28 tests passed (including the 7 new ones).
- `npm run build` (tsc + vite): OK. `npm run lint`: clean.
- `node scripts/related-lists.mjs`: `ECONNREFUSED ::1:7082`. There is no
  catalog-service, and `docker compose ls -a` lists no projects.

## Found: C-1 couldn't be tested in this run

C-1 is the riskiest claim. The plan has the builder write the link map "from
the seed's names and descriptions" (`seed/catalog.sql:11-24` in the dev-env
repo), then run the script against the seeded dev stack. Neither was available:

- The dev-env repo isn't in this workspace, and reads outside the workspace
  and the spike folder were refused (research.md too).
- No dev stack is running, and there is no compose file in `web` to start one.
  The plan also forbids touching the dev environment.

All I know of the seed is what the plan says (6 = dripper, 11 = old hand
grinder, inactive, 12 = paper filters, no price) and the names used in tests
("Espresso beans 1kg", "Hand grinder"). Writing 10 lists from that would be
guessing, so I didn't. For the same reason, C-3's check by hand (step 4), its
screenshot and `e2e/orders.spec.ts` (C-4) were not run.

## Claims status

| Claim | Status |
|---|---|
| C-1 | **Not tested.** The script is ready, the link map is empty except for the traps. Blocked on the seed. |
| C-2 | Holds in unit tests (`related.test.ts`). |
| C-3 | Holds in the component test. The check by hand and the screenshot were not done (no stack). |
| C-4 | Existing unit tests pass unchanged. `e2e/orders.spec.ts` was not run (no stack). Code inspection: the block only shows with a non-empty cart, and no existing label or test ID changed. |

## Decisions

- I built and tested the seed-independent parts first, so the next run only
  needs the data and a stack.
- Test link data is mocked in the page test rather than relying on the real
  map, so the page test doesn't depend on the curated content.

## How to run (once the stack is up)

```
npm ci
npx vitest run
# dev-env stack started and seeded (catalog on :7082, orders on :7081)
node scripts/related-lists.mjs > lists.md
npm run dev   # http://localhost:5173/orders/new
E2E_BASE_URL=http://localhost:7080 npm run e2e
```

## Could not do

C-1's link map and its evidence (`evidence/lists.md`), the check by hand and
its screenshot, and the e2e run. All need the seed or a running seeded stack
(question Q below).
