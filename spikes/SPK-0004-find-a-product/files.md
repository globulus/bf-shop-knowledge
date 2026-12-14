# SPK-0004: the prototype's files

`ready` can be taken over as it is, `needs work` with what it says, `throwaway` not at all.

| File | Mark | What to know |
|---|---|---|
| `e2e/products.spec.ts` | needs work | type-checks and lists 18 tests, never run (no stack, no browser here) |
| `src/index.css` | needs work | phone layout (≤600px) never rendered in a browser; check at 390x844 |
| `src/lib/productSearch.test.ts` | ready | matcher tests incl. the seed's purpose words, accents, % and _, ranking, 5,000-product timing |
| `src/lib/productSearch.ts` | ready | pure matcher (normalize, indexProducts, searchIndex, matchProducts), rules portable to catalog-service |
| `src/pages/ProductListPage.test.tsx` | ready | component tests for C-1 to C-8; existing tests kept, 'searches by text' expects the paged request |
| `src/pages/ProductListPage.tsx` | needs work | behaviour seen only in jsdom, never in a browser; new text hard-coded English (repo has no localization) |
| `src/test/api-mock.ts` | ready | sampleProducts with descriptions, manyProducts and pagedProducts helpers |
