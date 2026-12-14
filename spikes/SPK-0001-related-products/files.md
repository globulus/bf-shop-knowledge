# SPK-0001: the prototype's files

`ready` can be taken over as it is, `needs work` with what it says, `throwaway` not at all.

| File | Mark | What to know |
|---|---|---|
| `scripts/related-lists.mjs` | throwaway | C-1 comparison script, with an API mode and a --seed SQL-parsing mode |
| `src/lib/related-links.json` | throwaway | hand-picked links for the 12 demo-seed products; for real these belong in a catalog-service table |
| `src/lib/related.test.ts` | needs work | covers C-2's traps, including with the real seed map; the seed-map test goes when the map moves to the backend |
| `src/lib/related.ts` | needs work | relatedFor() logic is sound and tested, but it reads a static JSON map; for real it takes links from a catalog endpoint |
| `src/pages/OrderFormPage.test.tsx` | needs work | two added tests for C-3/C-4 rely on a mocked related-links.json |
| `src/pages/OrderFormPage.tsx` | needs work | the block works, but its text is hard-coded English (no localization mechanism yet), it uses inline styles, and the state hook is declared mid-body |
