# C-5: "Order again" is on every row, and the filled form survives a reload

**Holds** (unit tests with mocked APIs, made-up data).

`src/pages/OrderListPage.test.tsx` › "OrderListPage: order again":

- "offers "Order again" on every row, and "Cancel" still only for placed orders":
  four rows (PLACED #10, CANCELLED #8, SHIPPED #7, CANCELLED #6) each have an
  "Order again" button; "Cancel" only on #10.
- "opens the order form for a cancelled order that has an orderable product":
  clicking it on cancelled #6 goes to `/orders/new?from=6`.

The form at that URL is filled when opened directly (as a reload or typed URL
does): every form test in "OrderFormPage: order again" starts from
`MemoryRouter initialEntries={['/orders/new?from=<id>']}` with no state from the
list, e.g. "fills only the orderable product…" shows Espresso beans with
quantity 2.

The existing "offers cancel only for placed orders" test and the other existing
list and form tests pass unchanged.
