# C-16: an orderable old line without a quantity (review F-02)

Fault: an orderable product whose old lines had no `quantity` (optional in
`OrderLineResponse`) or 0 went into `products` but not into the cart, and
nothing into `leftOut`, so it was accounted for nowhere.

Fix (commit `2196159`, `src/lib/reorder.ts`): after the lines are sorted,
every product whose cart quantity is 0 is taken out of `products` and
`priceChanges` and named in `leftOut` with the new reason `no-quantity`:
"<name>: had no quantity in the old order". A product with one
quantity-less line and one line with a quantity is taken over as before.

When it is the only product, the plan has nothing orderable, so the list
says "Nothing of order #N can be ordered any more:" and names it, instead of
"Order #N has no products to order again."

Tests, `src/lib/reorder.test.ts`, describe "planReorder: every old line is
accounted for":

- names an orderable product whose lines have no quantity or 0, and keeps it
  out of the form (cart {3: 1}, products [3], no price change, two named;
  cart + named = 3 distinct products)
- takes a product over when only one of its lines has no quantity
- has nothing orderable when the only product has no quantity
- `leftOutText` test: the `no-quantity` sentence

Broken on purpose: with the new loop skipped, the first and third fail.
Restored: 26/26 pass.
