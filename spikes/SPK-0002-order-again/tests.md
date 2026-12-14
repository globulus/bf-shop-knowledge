# SPK-0002 "Order again": test report

Run RUN-20261214T120516Z-spike-tester, effort `poc`. The plan proves every claim with Vitest tests against mocked APIs, and it says the product stack does not run. So I ran the suite and read the tests against each claim's holds/fails wording. I did not click through a browser, so there are no screenshots. There is nothing to see except mocked test output.

## Claims

| Claim | Result | What I did | What I saw |
|---|---|---|---|
| C-1 refused products left out, rest goes through | holds | Ran the suite verbosely. Read `OrderFormPage.test.tsx` "fills only the orderable product…" | Only Espresso beans is filled (qty 2). The status region lists the four others with their reasons (missing, inactive, no price, CHF). The POST body has one line, `productId: 1`. |
| C-2 nothing orderable: stay on list, say why | holds | Ran the list test "stays on the list and names each product…". Read the form test "sends the customer back…" | The list stays put and names all three products. Direct `?from=8` redirects to the Orders heading with the same notice. No "New order" heading or "Place order" button is left. The row is still there. |
| C-3 changed price shown, total at today's price | holds | Read "names a changed price as old → new…" | The notice reads `Decaf beans 1kg: €18.90 → €19.90`. The unchanged Hand grinder is not named. The total is €103.80, not €101.80. |
| C-4 product outside the form's list | holds | Read "shows a re-ordered product the form's own product list doesn't have…" | Cupping spoon is shown with qty 3 and POSTed as `productId: 30`. |
| C-5 button on every row, URL survives reload | holds | Ran the list tests for every row and for the cancelled order. Read the form test that opens `?from=` directly | Every status has "Order again". Cancel is still PLACED only. The click navigates to the form, and the form opened at the URL is filled. |
| C-6 failing check handled | holds | Ran the 404 and rejected-request tests on the list and on the form. Ran the lookup-failure test | The list shows an error and stays. The form shows an error and an empty form that can be filled by hand and POSTed. A failed lookup is named "couldn't be checked" and the orderable line is kept. No order is placed on error. |
| C-7 notices in `role="status"`, present before text | holds (markup only) | Read the "status region… empty" tests on both pages | `getByRole('status')` finds the region. It is empty while the check is pending, then gets the texts of C-1, C-2 and C-3. |

Also run: `npm ci`, `npm test` (6 files, 46 tests pass), `npm run lint` (clean) and `npm run build` (clean). The builder's numbers match.

## Beyond the claims

- Not checked, and the plan lists it as faked: a running orders-service or catalog-service, the speed of up to 50 parallel lookups, and screen readers.
- The builder lists these poc limits: typed quantities are replaced by the plan if the check finishes late, a line without `productId` is skipped silently, and text is hard-coded English.
- `npm ci` reports 11 audit vulnerabilities in existing dependencies. This is outside the spike.

## How it was run

```
npm ci
npm test -- --reporter=verbose
npm run lint
npm run build
```
