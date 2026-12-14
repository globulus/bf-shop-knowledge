# SPK-0001: the prototype's files

`ready` can be taken over as it is, `needs work` with what it says, `throwaway` not at all.

| File | Mark | What to know |
|---|---|---|
| `scripts/related-lists.mjs` | throwaway | C-1 comparison script, not yet run (no stack) |
| `src/lib/related-links.json` | throwaway | only the dripper's two trap links (6 -> 12, 11); the curated map for C-1 is not written yet |
| `src/lib/related.test.ts` | needs work | covers C-2's traps and merge/cap rules on made-up products; would move with the real data source |
| `src/lib/related.ts` | needs work | relatedFor is right for the sketch; for real the links come from catalog-service, not a static JSON import |
| `src/pages/OrderFormPage.test.tsx` | needs work | two new tests for C-3/C-4 with mocked links; existing tests untouched |
| `src/pages/OrderFormPage.tsx` | needs work | block works and is tested, but text is hard-coded English (no localization mechanism) and the status line is visible rather than visually hidden |
