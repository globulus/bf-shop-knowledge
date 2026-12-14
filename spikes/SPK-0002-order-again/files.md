# SPK-0002: the prototype's files

`ready` can be taken over as it is, `needs work` with what it says, `throwaway` not at all.

| File | Mark | What to know |
|---|---|---|
| `e2e/reorder.spec.ts` | needs work | main path written and type-checked, never run against a seeded stack |
| `src/api/client.ts` | ready | adds the OrderLine type alias |
| `src/index.css` | needs work | notice-warning added; its colours are not checked for contrast and were never seen in a browser |
| `src/lib/reorder.test.ts` | ready | unit tests for C-8, C-10, C-12, C-16; one go-1 test updated to expect the signal |
| `src/lib/reorder.ts` | ready | per-request 10 s limit and abort, named product-less lines, old order's customer and line order, refusal at placing (refusedProductId, whyRefused), all re-order texts |
| `src/pages/OrderFormPage.test.tsx` | ready | page tests for C-8, C-9, C-10, C-12, C-13, C-14, C-16 |
| `src/pages/OrderFormPage.tsx` | needs work | keeps plan, cart, customer, error and checkedFrom when ?from= changes on the same mounted page (F-01). The 'New order' nav link shows the old re-order, and Back skips the busy state, so typed quantities are overwritten. |
| `src/pages/OrderListPage.test.tsx` | ready | page tests for C-10, C-11, C-14, C-15, C-16 |
| `src/pages/OrderListPage.tsx` | ready | one check at a time, abort on leaving, focus to notice, handed-over notice shown once, no-lines sentence |
| `src/test/api-mock.ts` | ready | sample orders 13-16, refuse() for orders-service's 422, holdBack() for held-back answers |
