# SPK-0001 build — RUN-20261214T110230Z-spike-builder

## Asked
Build the SPK-0001 "Related products" prototype (sketch, tied to `web`) on
`spike/SPK-0001`, starting with the riskiest claim, C-1.

## Done
- Looked for the seeded catalog, which C-1 needs before anything else:
  - `node` fetch of `http://localhost:7082/api/products?activeOnly=false&pageSize=200`
    gave `ECONNREFUSED`.
  - `docker compose ls -a` showed no projects.
  - The task input names no dev-env path, and none of the additional working
    directories (knowledge-main, this run folder) is the dev-env repo. Q8's
    answer said there would be one.
  - Read was refused on `/Users/Shared/Globuli-bf/worktrees/Shop/code-main/seed/catalog.sql`
    and `/Users/Shared/Globuli-bf/repos/Shop/dev-env/seed/catalog.sql`.
    `ls /Users/Shared/Globuli-bf/worktrees/Shop` was refused too.
  - `rg` over knowledge-main and the worktree finds only products 1, 2, 6, 11
    and 12, as in earlier runs.
- `npm test`: 6 files, 28 tests passed (same as the earlier runs).
- No new commits. The earlier commits are still there: b52e21e (relatedFor,
  the block, C-2/C-3 tests) and 6ab2ff4 (the C-1 script).

## Found
C-1 is still blocked. This is the fifth build run with the same blocker.
Q4–Q8 were each answered with a fix, but none of those fixes reached the
run's environment: no running stack, no pasted product list, and no dev-env
directory.

## Decisions
- I did not write link data for products I can't see. C-1 asks whether hand-picked lists make sense
  on *this* catalog, so invented lists would prove nothing.
- I did not try to reach the seed by other routes (for example node file
  reads) after the file tools refused it. That would get around the run's
  permissions.

## Not done
- C-1 (link map for all 12 products, `evidence/lists.md`): needs the catalog.
- C-3 check by hand with a screenshot and C-4 e2e run: need the running stack.
  Q6 already leaves these to the tester.

## How to run what exists
- `npm install`, then `npm test` (unit and component tests, including C-2 and C-3).
- With a seeded stack: `node scripts/related-lists.mjs > evidence/lists.md`
  (catalog-service on :7082 by default).
