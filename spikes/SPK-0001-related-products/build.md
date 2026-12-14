# SPK-0001 build report: RUN-20261214T105822Z-spike-builder

## What I was asked to do

Build the prototype for SPK-0001, "Related products" (tied to `web`, effort
`sketch`), following the plan. Its answers in questions.md say the
remaining C-1 work can now go on.

## What I did

- Read the plan, questions.md and fit.md.
- Checked the branch: the earlier run committed
  `src/lib/related.ts`, `src/lib/related.test.ts`,
  `src/lib/related-links.json` (only the dripper's two trap links),
  `scripts/related-lists.mjs` and the order-form block and its tests
  (b52e21e, 6ab2ff4).
- `npm test`: 6 files, 28 tests passed (11:58:41).
- `node` fetch of
  `http://localhost:7082/api/products?activeOnly=false&pageSize=200`:
  `ECONNREFUSED`. `docker compose ls -a`: no projects.
- Searched questions.md, the web worktree and knowledge-main for the seeded
  catalog. Only 5 products are known (ids 1, 2, 6, 11, 12, from the plan and
  `src/test/api-mock.ts`). The plan's other spike files (research.md, the
  folder listing) were not readable in this run.

## What I found

Q6 was answered with "Paste the 12 seeded products (id, name, description,
category, active, price) into questions.md, so C-1 can be done offline now".
The answer was recorded, but the products were never pasted: questions.md
ends at the answer line and holds no product table. So C-1 is still blocked
for the same reason as in the last three runs. `related-links.json` can't be
written for 12 products that I can't see, and `scripts/related-lists.mjs`
can't run without a catalog.

## Decisions

- I did not make up the 7 unknown products or their links. C-1 asks whether
  the lists are sensible on *this* catalog, so lists written for an invented
  catalog would prove nothing. Doing it would be guessing (common
  constitution §2).
- I committed nothing new. The branch is the same as at the start of the run.

## What I couldn't do

- C-1: the link map for all 12 products, and running the script to make
  `evidence/lists.md`.
- C-3 check by hand and C-4 e2e run: the stack is down. Q6's answer leaves
  these to the tester.

## State of the claims

| Claim | State |
|---|---|
| C-1 | Not tested: no catalog. Script written, never run. |
| C-2 | Unit tests for the seed's traps pass (`src/lib/related.test.ts`). |
| C-3 | Component test passes (`OrderFormPage.test.tsx`). No check by hand yet. |
| C-4 | Existing unit tests pass unchanged. e2e not run (no stack). |

## How to run what exists

```
npm install
npm test
node scripts/related-lists.mjs http://localhost:7082 > lists.md   # needs the seeded catalog-service
```
