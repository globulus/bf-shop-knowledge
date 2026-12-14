# C-9, C-12: `?from=` changing while the order form stays mounted (review F-01)

Fault: `/orders/new` and `/orders/new?from=N` are one route, so one
`OrderFormPage` instance stayed mounted across the "New order" link and Back.
It kept the old re-order (notice, quantities, Customer ID of the old order's
customer, its error). On Back the form was not busy while the new check ran.

Fix (commit `62e4893`): `OrderFormPage` reads `from` and renders
`<OrderForm key={fromId ?? 'plain'} fromId={fromId} />`. Each `from` gets a
fresh form: all state starts from nothing, and the customer is the
remembered one again.

Tests, `src/pages/OrderFormPage.test.tsx`, describe
"C-9, C-12: `from` changes while the page stays mounted" (one router, a nav
with the "New order" link, an "Order 9 again" link and a Back button):

| Test | Shows |
|---|---|
| shows the plain form for the remembered customer after "New order", and places it for them | after ?from=14 (customer-b) → "New order": Customer ID customer-a, no "Filled in from", empty status region with no class, quantities 0, rows by name only, "Place order" disabled; placing sends customer-a |
| finds the form busy again on Back to ?from=, so nothing typed is overwritten | Back to ?from=14 with the order held back: `aria-busy="true"`, inputs and "Place order" disabled, typing "5" does nothing; after the answer: filled, quantity 1, customer-b |
| drops the error of one order when another is opened | ?from=404 → ?from=9: "Order 404 not found" is gone, form filled from #9 |

Broken on purpose: with the `key` removed, all three fail
(`npx vitest run src/pages/OrderFormPage.test.tsx -t "stays mounted"`:
3 failed; customer-b instead of customer-a, "Filled in from order #14" still
shown, "Order 404 not found" still shown). With the key back: 33/33 pass.
