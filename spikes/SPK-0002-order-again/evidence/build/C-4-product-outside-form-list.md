# C-4: A product of the old order is in the form even when the form's own list doesn't have it

**Holds** (unit tests with mocked APIs, made-up data).

The form's product list mock (`GET /api/products?pageSize=100`) answers with
`sampleProducts` only (ids 1-3). Old order #10 has "Cupping spoon" (id 30) ×3,
which only the by-ID lookup knows (active, €7.50).

`src/pages/OrderFormPage.test.tsx` › "shows a re-ordered product the form’s own product list doesn’t have, and sends it":

- a row "Cupping spoon" with quantity 3 is shown, next to the list's own
  products (Hand grinder is still there);
- "Place order" sends `lines: [{ productId: 30, quantity: 3 }]`.

How: the form merges the plan's products (fresh from `GET /api/products/{id}`)
into its list by ID and sorts by name.
