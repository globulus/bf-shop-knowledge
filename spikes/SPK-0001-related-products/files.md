# SPK-0001: the prototype's files

`ready` can be taken over as it is, `needs work` with what it says, `throwaway` not at all.

| File | Mark | What to know |
|---|---|---|
| `scripts/related-lists.mjs` | throwaway | C-1 script printing hand-picked vs same-category lists; never run (from 6ab2ff4) |
| `src/lib/related-links.json` | throwaway | incomplete, only the dripper's trap links; the seed catalog was never reachable |
| `src/lib/related.test.ts` | throwaway | unit tests for the C-2 traps (from b52e21e) |
| `src/lib/related.ts` | throwaway | relatedFor() merges hand-picked links, drops in-cart and unorderable products, caps at 4 (from b52e21e) |
| `src/pages/OrderFormPage.test.tsx` | throwaway | new component tests for C-3; existing tests untouched (from b52e21e) |
| `src/pages/OrderFormPage.tsx` | throwaway | 'Goes well with' block with hard-coded English text (from b52e21e) |
