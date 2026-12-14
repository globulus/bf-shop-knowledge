# C-6: When re-ordering can't be checked, the customer is told and nothing breaks

**Holds** (unit tests with mocked APIs, made-up data).

From the order list (`src/pages/OrderListPage.test.tsx`):

- "shows an error and stays when the order is not found": orders-service 404
  → `<p class="error">Order 7 not found</p>` (its `detail`), no navigation, 4 rows.
- "shows an error and stays when the order cannot be requested": rejected
  request → "Could not load order #7.", no navigation.

At the form's URL (`src/pages/OrderFormPage.test.tsx`):

- "shows an error and an empty form that can be filled by hand when the order is not found":
  `/orders/new?from=404` shows "Order 404 not found", an empty status region,
  quantities at 0; typing 1 for Hand grinder and "Place order" sends that line.
- "shows an error when the order cannot be requested": "Could not load order #7.",
  empty form, nothing placed.
- "names a product whose lookup failed as not checked, and keeps the orderable one":
  order #9 with the Decaf beans lookup rejected → Hand grinder ×1 filled, the
  notice says "Decaf beans 1kg: couldn't be checked", total €64.00.

A product lookup that answers 500 is also "couldn't be checked"
(`src/lib/reorder.test.ts` › "marks a product as unchecked when its lookup fails, and keeps the rest");
only a 404 counts as "no longer in the shop".
