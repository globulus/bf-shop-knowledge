# SPK-0001 build, RUN-20261214T105514Z-spike-builder

## Asked

Build the "Related products" prototype (effort `sketch`, tied to `web`) by
the plan. Question 4 of questions.md was answered: "Start and seed the
dev-env stack before the next build run". This run was to pick up from
there: write `related-links.json` for the 12 seeded products, run
`scripts/related-lists.mjs` for C-1, check C-3 by hand and run the e2e
suite for C-4.

## Done

- Checked for the dev stack:
  - `node -e "fetch('http://localhost:7082/api/products?activeOnly=false&pageSize=200')…"`
    returned `ECONNREFUSED`.
  - Ports 5173, 7080, 7081, 7082, 7083, 8080, 8081 and 3000 all returned
    `ECONNREFUSED`.
  - `docker compose ls -a` listed no projects.
- Looked for the seed catalog anywhere readable (`rg` over `e2e/`,
  `src/test/` and knowledge-main). Only two seeded products are named
  there: "Espresso beans 1kg" (1) and "Hand grinder" (2)
  (`src/test/api-mock.ts:26-27`, `e2e/orders.spec.ts:10`). The plan itself
  names the dripper (6), the old hand grinder (11, inactive) and the paper
  filters (12, no price). That is 5 of 12.
- Re-ran the checks on what the last run built (b52e21e, 6ab2ff4):
  - `npm test`: 6 files, 28 tests passed. These include the C-2 unit tests
    in `src/lib/related.test.ts` and the C-3/C-4 component tests in
    `OrderFormPage.test.tsx`.
  - `npm run lint`: clean.
  - `npx tsc -b`: clean.
- No new commits. Nothing changed in this run.

## Claims

| Claim | State |
|---|---|
| C-1 hand-picked beats same category | **Not shown.** The link map holds only the dripper's two trap links, and the script hasn't been run. Both need the seeded catalog. |
| C-2 only orderable products shown | Unit tests pass with the seed's traps (6 → 12, 11), using a hand-written fixture. Not seen against real seed data. |
| C-3 one click adds | The component test passes: quantity set to 1, total changes, status announces "Added …", block hides. Not checked by hand on the dev stack, so there is no screenshot. |
| C-4 existing form untouched | Existing unit tests pass unchanged. `e2e/orders.spec.ts` not run, because it needs the stack. |

## Decisions

- I didn't invent the other 7 seeded products or their links. C-1 is the
  riskiest claim, and the plan's judgement of "sensible" rests on the real
  seed. Made-up products would turn C-1 into a guess.
- I didn't look for a way to start the dev stack. web has no compose file,
  the dev-env repo isn't readable from this run, and the plan forbids
  changing the dev environment.

## Not done, and why

C-1, the C-3 check by hand and the C-4 e2e run. All three need the seeded
dev stack, which the answer to question 4 said would be running but wasn't
at 2026-12-14 ~11:55 local.

## Files (as left by b52e21e, 6ab2ff4)

- `src/lib/related.ts`: needs work. The logic is fine, but the links come from a static file.
- `src/lib/related.test.ts`: needs work. Fine as C-2 tests, but the fixture is made up.
- `src/lib/related-links.json`: throwaway. It holds only the two trap links.
- `src/pages/OrderFormPage.tsx`: throwaway. The block's text is hard-coded English with inline styles.
- `src/pages/OrderFormPage.test.tsx`: needs work. It mocks the link file.
- `scripts/related-lists.mjs`: throwaway. It hasn't been run.
