# SPK-0001: the prototype's files

`ready` can be taken over as it is, `needs work` with what it says, `throwaway` not at all.

| File | Mark | What to know |
|---|---|---|
| `scripts/related-lists.mjs` | throwaway | the C-1 comparison script, never run because the catalog API was unreachable |
| `src/lib/related-links.json` | throwaway | holds only the dripper's two trap links; the seed catalog wasn't available |
| `src/lib/related.test.ts` | needs work | covers C-2's traps, but on a made-up fixture rather than seed data |
| `src/lib/related.ts` | needs work | the merge, filter and cap logic is sound and tested; the links come from a static file, not catalog-service |
| `src/pages/OrderFormPage.test.tsx` | needs work | new C-3/C-4 tests pass, but they mock the link file |
| `src/pages/OrderFormPage.tsx` | throwaway | sketch block with hard-coded English and inline styles |
