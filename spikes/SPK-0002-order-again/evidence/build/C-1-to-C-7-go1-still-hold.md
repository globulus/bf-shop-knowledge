# C-1 to C-7 (go 1) still hold

All go-1 tests pass (part of the 84, `C-all-vitest-results.json`).

Go-1 tests changed on purpose:

| Test | Change | Why |
|---|---|---|
| `src/lib/reorder.test.ts` › loadReorder › loads the order and each product by ID, then plans | The two `toHaveBeenCalledWith` expect `signal: expect.any(AbortSignal)` too. | Each request now carries the time limit's signal (C-10). Still checks one order request and one lookup per distinct product (5 for 5). |

No other go-1 test changed. Go-2 changes to go-1 details that no go-1 test checked:

- the row order (re-ordered first instead of all rows by name), C-13;
- the notice class (`notice notice-warning` when something is left out or
  changed), C-13;
- focus moved to the notice, C-14;
- "Order again" disabled on every row during a check, not only on the clicked
  one, C-11 (the go-1 test checks the clicked row, which still holds);
- `LeftOut.productId` may be `null` (a line without one), C-16.

Requests on the usual path, counted from the mocks and the code: on the list,
1 `GET /api/v1/orders/{id}` + 1 `GET /api/products/{id}` per distinct product;
on the form again the same, plus the form's usual `GET /api/products?pageSize=100`.
For an order of n distinct products that's 2 + 2n re-order requests (12 for 5).
Tests: `reorder.test.ts` › loads the order and each product by ID (ordersGet 1×,
catalogGet 5× for 5 products); `OrderListPage.test.tsx` › stays on the list and
names each product… (ordersGet 2×: the list and the order).
