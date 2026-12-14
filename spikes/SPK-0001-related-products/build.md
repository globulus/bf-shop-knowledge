# SPK-0001 build — RUN-20261214T110024Z-spike-builder

## Asked

Build the SPK-0001 "Related products" prototype (tied, `web`, effort
`sketch`) per the plan, now that Q7 was answered: "Give the builder read
access to dev-env's seed/catalog.sql".

## Done

- Read plan, questions (Q1–Q7) and fit.
- Earlier runs had already built and committed the code side: `b52e21e`
  (`src/lib/related.ts`, `related.test.ts`, `related-links.json` with only
  the dripper's two trap links, the "Goes well with" block and its tests in
  `OrderFormPage.tsx` / `.test.tsx`) and `6ab2ff4` (`scripts/related-lists.mjs`).
- Tried to reach the seeded catalog, which C-1 needs before anything else
  can go on:
  - Read `/Users/Shared/Globuli-bf/worktrees/Shop/code-main/seed/catalog.sql`:
    refused by the harness.
  - Read `/Users/Shared/Globuli-bf/repos/Shop/dev-env/seed/catalog.sql`:
    refused.
  - `ls /Users/Shared/Globuli-bf/worktrees/Shop`: refused (only commands run
    from the workspace root are allowed).
  - `rg --files` over the knowledge-main dir (an allowed extra directory):
    no seed file there.
  - `rg` over the worktree: only products 1, 2 (`src/test/api-mock.ts:26-27`)
    and, from the plan, 6, 11, 12 are known.
  - `node` fetch of `http://localhost:7082/api/products?activeOnly=false&pageSize=200`:
    `ECONNREFUSED`. `docker compose ls -a`: no projects.
- `npm test`: 6 files, 28/28 tests pass (the same as the last run).

## Found

The access Q7 granted doesn't show up in this run. The task input names no
path to the dev-env repo. No extra working directory points to it, and Read
is refused on the two paths the plan and the earlier questions point to. I
didn't use `node` to read the file around the Read refusal: the common
constitution §10 says to return `blocked` rather than look for a way around
a missing permission.

## Decisions

- No new code this run. C-1 is the riskiest claim. A link map written
  without the real 12 products would prove nothing, and the plan says to
  build the riskiest claim first.
- Blocked with a maintainer question that asks for an exact path plus a
  Read permission, or the pasted product table.

## Not done

- C-1: `related-links.json` for all 12 products, a run of `scripts/related-lists.mjs`,
  and `evidence/lists.md`. Blocked on the catalog.
- C-3 check by hand and its screenshot, and C-4's e2e run: these need the
  running stack. Per Q6 they are left for the tester.
- C-2 and the C-3/C-4 unit/component parts are built and pass (from `b52e21e`).

## How to run what exists

```
npm install
npm test                       # unit + component tests, incl. C-2/C-3
node scripts/related-lists.mjs # needs catalog-service with seed on :7082
```
