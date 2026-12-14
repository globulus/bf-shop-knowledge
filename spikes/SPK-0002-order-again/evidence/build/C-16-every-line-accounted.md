# C-16. Every old line is accounted for

Holds, in Vitest (commit `7f027f7`).

`planReorder` now names a line without `productId` ("Product without a number in
the old order: couldn't be checked", or by its `productName`), takes the
catalog's name for a line without `productName`, and an order without lines
keeps the customer on the list with "Order #N has no products to order again."

| Test | What it shows |
|---|---|
| `reorder.test.ts` › planReorder: every old line is accounted for › names a line without a product ID, by its name when it has one | Both texts. |
| › names a line without a product name by the catalog's name | "Kettle: €9.00 → €10.00". |
| › puts each line in the cart or names it… | 9 lines: 7 distinct products (one on two lines, one without a name) + 1 product-less line; cart products (2) + named lines (6) = 8 = 7 + 1. |
| `OrderListPage.test.tsx` › C-16 | Order #15 (no lines) from the list: the sentence, focused, no navigation. |
| `OrderFormPage.test.tsx` › C-16 | `?from=15`: back to the list with the sentence. |

Not covered: an old line with a missing or 0 quantity (orders-service requires
1..999, `openapi/orders.json:228-229`). Such a product would be in neither list.
