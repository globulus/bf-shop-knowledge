# SPK-0002: the prototype's files

`ready` can be taken over as it is, `needs work` with what it says, `throwaway` not at all.

| File | Mark | What to know |
|---|---|---|
| `src/api/client.ts` | ready | adds the OrderLine type alias |
| `src/lib/reorder.test.ts` | ready | unit tests for each reason, price change, duplicates, loadReorder errors |
| `src/lib/reorder.ts` | needs work | substance is right (planReorder, texts, loadReorder, route-state type); missing localization of texts, handling of lines without productId, and a measured answer on 50 parallel lookups |
| `src/pages/OrderFormPage.test.tsx` | ready | 8 new tests in their own describe block; existing tests unchanged |
| `src/pages/OrderFormPage.tsx` | needs work | filled form, merge by ID, notice and redirect work; quantities typed before the check finishes are replaced, texts hard-coded English, no handling of the check/place race beyond the existing 422 message |
| `src/pages/OrderListPage.test.tsx` | ready | 7 new tests in their own describe block; existing tests unchanged |
| `src/pages/OrderListPage.tsx` | needs work | Order again button, check, notice and error work; texts hard-coded English, hand-over notice can reappear when the browser restores history state |
| `src/test/api-mock.ts` | throwaway | made-up sample catalog and old orders plus mockCatalog/mockOrders helpers for the tests; the helpers could be kept, the data is invented |
