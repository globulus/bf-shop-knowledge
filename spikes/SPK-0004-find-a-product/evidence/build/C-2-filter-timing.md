# C-2: how long filtering takes per keystroke

Measured with Node 24 on the build machine (Apple silicon), 2026-12-14,
calling the page's own matcher (`src/lib/productSearch.ts`) on made-up
products (name, SKU, a ~170-character description, one of 4 categories).
The catalog is indexed (normalized) once when it loads; each keystroke
then runs `searchIndex` on the typed text. 40 runs per size over the texts
`g`, `gr`, `gri`, `grin`, `brew`, `stor sca`, `xyz`, `product 4`.

| Products | Index once (ms) | Median per keystroke (ms) | Slowest of 40 (ms) |
|---:|---:|---:|---:|
| 11 | 0.2 | 0.00 | 0.44 |
| 1000 | 1.1 | 0.14 | 0.79 |
| 2000 | 1.1 | 0.20 | 0.45 |
| 5000 | 3.2 | 0.46 | 1.27 |

The plan's bar is a median under 50 ms for 5,000 products
(`productSearch.test.ts`, `filters 5,000 products in well under 50 ms`,
passes). The client expects under 1,000 products (questions.md, Q3).

Not measured: rendering the narrowed table in a browser, and loading the
catalog over the network (one request per 200 products, each with
catalog-service's per-product price query). A phone's CPU is slower than
this machine; even 20× slower stays under 10 ms for 5,000 products.

Also seen in component tests (`ProductListPage.test.tsx`): the rows narrow
after each of `g`, `gr`, `gri` with no button press, and `/api/products` is
asked once, before typing.
