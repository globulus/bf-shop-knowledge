# C-14. The customer is taken to the notice

Holds for where focus goes, in Vitest/jsdom (commit `7f027f7`). Nobody listened
with a screen reader.

The notice's first line is a `<p tabIndex={-1}>` that gets focus: on the form
once it's filled; on the list when nothing can be ordered (clicked there, or
handed over by the form) and for an order without lines.

| Test | What it shows |
|---|---|
| `OrderFormPage.test.tsx` › C-14 › moves focus to the notice's first line once the form is filled | `document.activeElement` is "Filled in from order #9. Check it, then place the order." with `tabindex="-1"`. |
| › leaves focus alone on the plain form and on an error | Plain form and `?from=404`: `document.activeElement` is `body`. |
| `OrderListPage.test.tsx` › C-14 › moves focus to the first line when nothing can be ordered | "Nothing of order #8 can be ordered any more:" is focused. |
| › leaves focus on the button on an error | Order not found: focus stays on the clicked button. |
| › C-15 › shows it, focuses it, … | The handed-over notice's first line is focused. |
| › C-16 › keeps the customer on the list with a sentence | "Order #15 has no products to order again." is focused. |
