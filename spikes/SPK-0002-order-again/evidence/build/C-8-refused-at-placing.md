# C-8. A product refused at placing is named, taken out, and the rest can still be placed

Holds, in Vitest with mocked APIs (web branch `spike/SPK-0002`, commit `7f027f7`).

orders-service's 422 does carry the product: `ApiExceptionHandler.java:26-28`
(orders-service `main`) does `problem.setProperty("productId", e.getProductId())`,
which Spring writes as a top-level `productId` next to `detail`. The mock
`refuse(productId)` in `src/test/api-mock.ts` answers in that shape.

How the web does it: `refusedProductId(status, error)` (only a 422 with a numeric
`productId`), then `whyRefused(productId, name, currency)` looks the product up
again by ID and gives the reason in `leftOutText`'s words; the form sets that
product's quantity to 0 and shows `refusedAtPlacingText` in the existing
`<p className="error">` under the button (`src/lib/reorder.ts`,
`src/pages/OrderFormPage.tsx` `onSubmit`).

| Test (file › describe › title) | What it shows |
|---|---|
| `OrderFormPage.test.tsx` › C-8 › is named with its reason and taken out; the rest is kept and a second click sends it only | Order #16 (Espresso ×2, Decaf ×1, total €57.70). Decaf is made inactive after the fill; "Place order" gets `refuse(31)`. The error reads "Decaf beans 1kg: no longer sold. It was taken out of the order. You can place the order again."; the raw "Product 31 is not available" isn't shown; 1 POST only, no navigation; Decaf quantity 0, Espresso 2, Customer ID kept, total €37.80. The second click POSTs `[{productId: 1, quantity: 2}]` only and lands on the list. |
| › shows the error as on main for a 422 without productId and for any other error | 422 without `productId` → its `detail`; 500 → its `detail`; the quantity is untouched. |
| › names a product picked by hand on the plain form, and says when nothing is left | `/orders/new` without `?from=`: grinder refused while the catalog shows nothing wrong → "Hand grinder: can't be ordered at the moment. It was taken out of the order."; "Place order" disabled. |
| `reorder.test.ts` › refused at placing › (4 tests) | `refusedProductId` reads only a 422 with `productId`; `whyRefused` gives inactive / missing / other-currency, and "can't be ordered at the moment" when the catalog shows nothing wrong or doesn't answer. |

Broken on purpose (removed `setCart((c) => setQuantity(c, refusedId, 0))`):
both page tests above failed ("expected value 0, received 1"). Then restored.

New reason: `refused` ("…: can't be ordered at the moment"), for a refusal the
catalog can't explain (it shows the product fine, or doesn't answer). The plan
didn't name this case; without it the customer would be told "couldn't be
checked", which is wrong at placing.
