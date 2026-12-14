# SPK-0002: the prototype's files

`ready` can be taken over as it is, `needs work` with what it says, `throwaway` not at all.

| File | Mark | What to know |
|---|---|---|
| `e2e/reorder.spec.ts` | needs work | main path written and type-checked, never run against a seeded stack |
| `src/api/client.ts` | ready | adds the OrderLine type alias |
| `src/index.css` | needs work | notice-warning added; its colours are not checked for contrast and were never seen in a browser |
| `src/lib/reorder.test.ts` | ready | unit tests for a line with no quantity or 0, and the no-quantity sentence |
| `src/lib/reorder.ts` | needs work | F-02 fixed (reason no-quantity); still needs localization keys once the shop has a mechanism |
| `src/pages/OrderFormPage.test.tsx` | ready | adds a describe that changes ?from= within one router (New order link, Back, another order) |
| `src/pages/OrderFormPage.tsx` | ready | keyed by ?from=, so the re-order state never outlives its URL (F-01 fixed); the rest as reviewed |
| `src/pages/OrderListPage.test.tsx` | ready | page tests for C-10, C-11, C-14, C-15, C-16 |
| `src/pages/OrderListPage.tsx` | needs work | an error from a failed check stays after a later check (F-01), and the list's 'nothing can be ordered' notice still has the green success class `notice`, not `notice notice-warning`. |
| `src/test/api-mock.ts` | ready | sample orders 13-16, refuse() for orders-service's 422, holdBack() for held-back answers |
