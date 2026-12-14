# C-12. The new order is for the old order's customer (assumed; answered so in question 5)

Holds, in Vitest with mocked APIs (commit `7f027f7`). Question 5's answer
(questions.md) takes the old order's customer, editable, which matches the plan.

`planReorder` keeps the old order's `customerId`; the form sets the Customer ID
field from it on fill. The field stays editable; "Place order" remembers what is
sent, as the form did before (`setCustomerId`, `src/lib/customer.ts` unchanged).

| Test (`OrderFormPage.test.tsx` › C-12) | What it shows |
|---|---|
| fills, sends and remembers the old order's customer, and the field can be changed | Remembered `customer-a`, order #14 of `customer-b`: field shows `customer-b`, enabled; POST sends `customer-b`; `getCustomerId()` is then `customer-b`. |
| lets the customer change it | Changed to `customer-c` → POST sends `customer-c`. |
| keeps the remembered customer without ?from= | Plain form shows `customer-a`. |
| `reorder.test.ts` › … › keeps the old order's customer and line order | Unit level. |
