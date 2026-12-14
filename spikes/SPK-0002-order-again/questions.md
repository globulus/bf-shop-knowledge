# SPK-0002: questions and answers

## 1. When a customer clicks "Order again", should it fill the order form for them to review, or place the new order at once?

The notes say "order the same products again, without putting them together one by one" (notes/reorder.md:3-5), which fits both. Placing at once would charge today's prices without the customer seeing them. The whole plan (the notice, the claims C-1 to C-6) assumes the form is filled for review.

- Fill the order form; the customer reviews it and clicks "Place order" *(suggested)*
- Place the order at once

**Answer** (the suggestion, taken by globulus, 2026-12-14): Fill the order form; the customer reviews it and clicks "Place order"

## 2. What should happen to products of the old order that can't be ordered any more (removed, no longer sold, no price, or sold in another currency now)?

The notes ask exactly this (notes/reorder.md:7). The plan leaves them out and names them. A replacement would need data the catalog doesn't have (no "replaced by" field).

- Leave them out of the new order and name each one with its reason *(suggested)*
- Refuse the whole re-order until the customer removes them
- Offer a replacement product

**Answer** (globulus, 2026-12-14): Leave them out and name each one with its reason. If nothing of the old order can be ordered any more, don't open the form: say so on the My orders page instead.

## 3. When a product costs something else now, is it enough to show the old and the new price on the form before ordering, with the order charged at today's price?

orders-service always charges today's price. Charging the old price would need an API change. The plan shows both prices and charges today's.

- Yes: show old → new price, charge today's price *(suggested)*
- Charge the old price
- Show only today's price, without pointing out the change

**Answer** (the suggestion, taken by globulus, 2026-12-14): Yes: show old → new price, charge today's price

## 4. Can every order be ordered again, including cancelled and shipped ones? And should the old order's delivery note be copied into the new one?

The plan puts "Order again" on every row and leaves the note empty. Copying an old note (for example "leave it with the neighbour") could send an outdated instruction with a new delivery.

- Every order can be re-ordered; the delivery note is not copied *(suggested)*
- Only shipped orders can be re-ordered; the note is not copied
- Every order can be re-ordered; the note is copied for the customer to edit

**Answer** (the suggestion, taken by globulus, 2026-12-14): Every order can be re-ordered; the delivery note is not copied

## 5. When a customer clicks "Order again" on an old order, whose order should the new one be: the old order's customer, or the customer ID the shop remembers on this browser?

The web shop has no login. The order list can show any customer's orders: its Customer ID filter starts from the remembered ID but can be changed without being remembered (web src/pages/OrderListPage.tsx:13,73-79). Only the order form remembers an ID (OrderFormPage.tsx:46). So after looking at customer B's orders, "Order again" would open a form for the remembered customer A, and the order would be placed for A. The plan assumes the old order's customer, editable in the form (claim C-12). If the answer is the remembered ID, C-12 changes to keep today's behaviour.

- The old order's customer, shown in the Customer ID field and still editable (suggested) *(suggested)*
- The customer ID remembered on this browser, as the order form does today
- The old order's customer, and the field cannot be changed

**Answer** (the suggestion, taken by globulus, 2026-12-14): The old order's customer, shown in the Customer ID field and still editable (suggested)
