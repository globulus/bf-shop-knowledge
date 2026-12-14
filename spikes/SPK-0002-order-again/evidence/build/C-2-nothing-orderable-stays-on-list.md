# C-2: When nothing can be ordered, the form doesn't open and the order list says why

**Holds** (unit tests with mocked APIs, made-up data).

Old order #8: Moka pot 3 cups (404), Milk jug 600ml (inactive), Tamper 58mm (no price).

From the list — `src/pages/OrderListPage.test.tsx` › "OrderListPage: order again" ›
"stays on the list and names each product when nothing can be ordered":

- no navigation to `/orders/new` happens;
- `getByRole('status')` reads "Nothing of order #8 can be ordered any more:" with
  three list items: "Moka pot 3 cups: no longer in the shop",
  "Milk jug 600ml: no longer sold", "Tamper 58mm: has no price at the moment";
- the 4 rows, the Customer ID and Status filters are unchanged, and the list was
  not reloaded (`ordersGet` called twice: list once, order #8 once).

By URL — `src/pages/OrderFormPage.test.tsx` › "sends the customer back to the order list when nothing can be ordered":
opening `/orders/new?from=8` ends on the "Orders" page with the same notice and
three items; no "New order" heading and no "Place order" button remain. The
form navigates with `replace` and hands the left-out lines over in route state.

Seen in tests only: the form briefly renders (with an empty status region)
before it navigates away, during the check. That is option 2's known cost,
accepted by the plan for the direct-URL case only.
