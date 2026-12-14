# C-9. Nothing the customer types is overwritten, nothing placed before the check ends

Holds, in Vitest with mocked APIs (commit `7f027f7`).

`OrderFormPage.tsx`: `checking = fromId != null && checkedFrom !== fromId`. While
checking: `aria-busy="true"` on the form, every quantity input, the Customer ID
input and "Place order" are `disabled`, and `onSubmit` returns early. The Customer
ID is disabled too (a decision: the fill sets it to the old order's customer,
C-12, which would otherwise overwrite what was typed).

| Test (`OrderFormPage.test.tsx` › C-9) | What it shows |
|---|---|
| marks the form busy and disables every input and "Place order" until the check ends | Order #9 held back: the products already loaded are shown; form `aria-busy="true"`; Espresso, Hand grinder, Customer ID and "Place order" disabled; typing "5" into Espresso leaves 0. After the answer: no `aria-busy`, inputs enabled with the plan's quantities (Hand grinder 1, Decaf 2), "Place order" enabled. |
| enables the inputs, empty, when the check fails | `?from=404`: error shown, inputs enabled, value 0. |
| is never busy without ?from= | The plain form has no `aria-busy` and enabled inputs, as on `main`. |

Broken on purpose (removed `disabled={checking}` from the quantity input): the
first test failed ("Received element is not disabled"). Restored.
