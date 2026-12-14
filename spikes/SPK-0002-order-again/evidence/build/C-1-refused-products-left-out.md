# C-1: Products that can't be ordered are found before placing and left out

**Holds** (unit tests with mocked APIs, made-up data; stack not running).

Web repo, branch `spike/SPK-0002`, commit `d9707b1`. `npm test` → 46 passed, 0 failed.

Old order #7 (`src/test/api-mock.ts`, `sampleOrders`), currency EUR:

| Line | Catalog answers (`GET /api/products/{id}`) | Outcome |
|---|---|---|
| Espresso beans 1kg ×2 | active, €18.90 | in the form, quantity 2 |
| Moka pot 3 cups | 404 | left out: "no longer in the shop" |
| Milk jug 600ml | `active: false` | left out: "no longer sold" |
| Tamper 58mm | no `price` | left out: "has no price at the moment" |
| Swiss filter papers | priced in CHF | left out: "now sold in CHF" |

Test `src/pages/OrderFormPage.test.tsx` › "OrderFormPage: order again" ›
"fills only the orderable product, names the others with their reason and sends one line":

- the status region lists exactly the four left-out lines above, by their old names;
- only "Espresso beans 1kg" has a quantity (2); none of the four has a row;
- "Place order" calls `POST /api/v1/orders` with
  `lines: [{ productId: 1, quantity: 2 }]` and nothing else.

Unit level: `src/lib/reorder.test.ts` › "leaves out each product orders-service would refuse, with its reason"
and › "loads the order and each product by ID, then plans" (5 by-ID lookups, one per line).

Check that the test bites: with the currency rule switched off in
`planReorder`, this test failed (the CHF product showed up as a price change
"CHF 4.00 → CHF 9.50" instead of being left out). The rule was restored; the
change was never committed.

Not shown: that orders-service really accepts the request. The four reasons
mirror `OrderService.createOrder` as `fit.md` describes it; no running service
was asked.
