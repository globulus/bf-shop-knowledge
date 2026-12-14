# SPK-0001 build, RUN-20261214T105632Z-spike-builder

## Asked

Build the SPK-0001 "Related products" prototype (sketch, tied to `web`) by
the plan, now that Q5 answered "start and seed the dev stack and confirm it
is up before the next build run".

## Did

- Checked the dev stack at the start of the run (2026-12-14 ~11:56):
  `node -e "fetch('http://localhost:7082/api/products?activeOnly=false&pageSize=200')…"`
  → `ECONNREFUSED`. Ports 5173, 7080, 7081, 7083, 8080, 8081 and 3000 also
  gave `ECONNREFUSED`. `docker compose ls -a` lists no projects.
- Searching the knowledge repos for the seed (`rg`) and listing the
  worktrees folder were refused by the run's permissions.
- Ran `npm test` on the branch as it stands: 6 files, 28 tests, all passed.
  That covers `src/lib/related.test.ts` (C-2's traps: dripper 6 → filters 12
  with no price, hand grinder 11 inactive, neither shown) and the new
  `OrderFormPage.test.tsx` tests (C-3: Add sets the quantity to 1, the total
  changes, the status region announces it), and the existing unit tests
  unchanged (part of C-4).
- No new code or commits in this run: nothing could be added without the
  catalog.

## Found

The stack is still not running, for the third build run in a row, although
Q4 and Q5 both answered that it would be.

## State of the claims

| Claim | State |
|---|---|
| C-1 sensible hand-picked lists | **Not shown.** `related-links.json` holds only the dripper's trap links. The other 10 products' names aren't known, so the map can't be written, and `scripts/related-lists.mjs` can't run. |
| C-2 only orderable shown | Unit tests pass (from b52e21e). Not seen on the real seed. |
| C-3 one click adds | Component tests pass. Not checked by hand and no screenshot: no stack. |
| C-4 form untouched | Existing unit tests pass unchanged. `e2e/orders.spec.ts` not run: no stack. |

## Decisions

- Didn't invent product names for the 10 unknown products. The claim is
  about *this* catalog, and made-up products would make C-1 meaningless.
- Didn't try to start a stack: web has no compose file, the dev-env repo
  isn't readable from this run, and the plan forbids touching the dev
  environment.

## Couldn't do

C-1, C-3's check by hand, and C-4's e2e run. All three need the seeded
catalog. Blocked on a question to the maintainer.

## How to run what exists

```
npm install
npm test                                  # unit + component tests
node scripts/related-lists.mjs http://localhost:7082 > lists.md   # needs the seeded stack
npm run dev                               # order form at /orders/new, needs the stack
```
