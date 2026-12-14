# SPK-0002 go 2 — code review

Run: RUN-20261214T152241Z-spike-reviewer. Spike SPK-0002 "Order again", effort
`feature`, tied to `web`. Reviewed `git diff 38105a3...HEAD` on
`spike/SPK-0002` (commits `7e21d48` to `7f027f7`) against the plan
(`spikes/SPK-0002-order-again/plan.md`). I only read code: per my role, I
changed no file and ran no tests, lint or build. Every statement below comes
from reading the code.

## In short

It is close to code the product would merge. The structure matches the
plan: all re-order logic and text are in `src/lib/reorder.ts`, the pages only
wire it up, it reuses `cart.ts`, `formatMoney`, `errorMessage` and the API
clients, and it adds no dependency and changes no API. The tests are concrete
and check each claim's "holds" wording.

There is one real fault. The order form keeps its re-order state when its
`?from=` changes while the page stays mounted. That happens when the customer
clicks the "New order" nav link on a filled form, or goes Back to it. In those
cases C-12's "without `?from=` the form shows A as on `main`" and C-9's
"nothing typed is overwritten" are not true (F-01). There is also one small
gap in the "every line is accounted for" guard (F-02). Apart from these, what
is left is hardening a real build would do anyway.

## What is wrong

1. **The form keeps the old re-order when `from` changes in place** (F-01,
   high). Files: `src/pages/OrderFormPage.tsx:27-37`, `:55-76`;
   `src/App.tsx:13,21`.
   `/orders/new` and `/orders/new?from=N` render the same route element, so
   React Router keeps one `OrderFormPage` instance across them. The effect at
   line 55 only starts a new check. It never clears `plan`, `cart`,
   `customerId`, `reorderError` or `checkedFrom`.
   - Clicking "New order" on a form filled from order 14 (customer B) leaves
     these on screen: "Filled in from order #14…", the old quantities, the
     warning look, the re-ordered rows first, and Customer ID `customer-b`.
     That is not the plain form, and "Place order" places it for B.
   - Pressing Back to `?from=14` then finds `checkedFrom === 14`, so
     `checking` is false. The form is not busy and its inputs are enabled
     while the new check runs. When the check ends, `setCart(result.plan.cart)`
     overwrites whatever the customer typed meantime.
   - Going from `?from=404` to `?from=9` keeps the old "Could not load order
     #404." next to the filled form.

   No test changes the URL while the form stays mounted. Every test renders
   a fresh `MemoryRouter`.
2. **An orderable line with no quantity or quantity 0 vanishes without a
   word** (F-02, medium). File: `src/lib/reorder.ts:128-131`.
   `setQuantity(cart, id, 0)` adds nothing to the cart. Yet the product is
   added to `products`, and nothing goes to `leftOut`. So the line is neither
   in the cart nor named. That contradicts the function's own doc comment
   (`:92-96`, "Every line ends up in one of the two") and C-16's fails-when
   count. On the form, the product appears first with quantity 0 and no
   explanation. Like the missing-`productId` case, this only guards against
   a bad answer: `quantity` is optional in `OrderLineResponse`.

Smaller points for the real build, not findings:

- `src/lib/reorder.ts:132-140`: if one product sits on two old lines at
  different unit prices, the last line's price is used for the
  "old → new" text.
- `src/pages/OrderFormPage.tsx:126-131`: while `whyRefused` runs (up to
  10 s), "Place order" shows "Placing…". The quantity inputs stay enabled,
  as on `main`. The left-out notice is not updated with the product refused
  at placing; the reason appears only in the error under the button.
- `src/pages/OrderFormPage.tsx:156-160`: the notice is both an
  `aria-live` (`role="status"`) region and the target of focus. Some screen
  readers may read it twice. Nobody has listened, as the plan says.
- The usual path still makes the whole check twice: once on the list, once
  on the form. Each request has its own 10 s limit, so the wait can reach
  20 s per page: 10 s for the order, then 10 s for the lookups.
- `src/pages/OrderListPage.tsx:115`: a failed check reports its error
  through the list's shared `error` state. Any list reload with
  `setError(null)`, such as a filter change, clears it.
- `src/test/api-mock.ts` `holdBack()`: only the most recent held request
  can be answered. That is enough for today's tests, but it would mislead
  someone who holds back two requests.
- `src/pages/OrderFormPage.test.tsx`, C-8 test:
  `queryByText('orders page')` checks for text that no route renders, so it
  can never fail. The check that matters is the
  `ordersPost.toHaveBeenCalledTimes(1)` next to it.

## What can be taken over

- **`src/lib/reorder.ts`**: can be taken over. It covers the time limit and
  abort (`withTimeLimit` races the request, so a mock or `fetch` that ignores
  the signal is still cut off), the refusal checks in orders-service's order,
  named product-less lines, line order, the old order's customer,
  `refusedProductId`/`whyRefused`, and all texts in one place. Missing: F-02,
  and localization keys once the shop gets a mechanism. Whether orders-service
  really puts `productId` at the top level of its 422 body is mocked, not
  checked (`src/test/api-mock.ts` `refuse()`).
- **`src/pages/OrderListPage.tsx`**: can be taken over. It runs one check at
  a time (ref plus disabled buttons), aborts on unmount, focuses the notice,
  shows the handed-over notice once via `replace`, and has the no-lines
  sentence. Nothing missing beyond the notes above.
- **`src/pages/OrderFormPage.tsx`**: needs work for F-01. A fix is to reset
  the re-order state when `fromId` changes, or to key the form by its
  `from`. The rest can be taken over: the busy form, the old customer, row
  order, "was €…", notice class, focus, and the refused product taken out at
  placing.
- **Tests** (`reorder.test.ts`, both page tests, `api-mock.ts`): can be
  taken over. They need one case for F-01 (navigate from `?from=` to plain
  and back within one router) and one for F-02.
- **`src/index.css`**: the class follows the stylesheet. The colours match
  `.status-PLACED`, but nobody has checked them in a browser or for
  contrast. "Needs work" is right.
- **`e2e/reorder.spec.ts`**: a sound main path in the style of
  `orders.spec.ts`. It assumes the list shows the newest order first for the
  remembered customer, and it was never run. "Needs work" is right.
- **`src/api/client.ts`**: one alias. Ready.

## File marks

I agree with the builder's marks except one:
`src/pages/OrderFormPage.tsx` is **needs work**, because of F-01.

## Decisions

- I rated F-01 high, not medium. It is reachable through the shop's own nav
  link from the filled form, it can place an order for another customer
  than the remembered one, and it makes two claims (C-9 and C-12) untrue.
  The go-1 form already kept `plan` the same way, but go 2 adds the customer
  and the busy state that make the effect worse. Nobody taking the code over
  would see it from the tests.
- I rated F-02 medium: it only guards against a malformed answer, but it
  breaks a claim the code states in its own comment.
