# SPK-0005: the prototype's files

`ready` can be taken over as it is, `needs work` with what it says, `throwaway` not at all.

| File | Mark | What to know |
|---|---|---|
| `.gitignore` | throwaway | ignores node_modules, dist, coverage |
| `SPIKE.md` | throwaway | how to install, test, start and try the prototype |
| `index.html` | throwaway | the prototype's single page |
| `package-lock.json` | throwaway | lockfile for the spike's toolchain |
| `package.json` | throwaway | the spike's own toolchain (React, Vite, Vitest, Testing Library, jsdom) |
| `scripts/smoke.mjs` | throwaway | serves the page with Vite, drives the built bundle in jsdom and records network/console |
| `src/BrewCalculator.test.tsx` | ready | component tests for C-2, C-3, C-5 (plain textContent assertions) |
| `src/BrewCalculator.tsx` | needs work | one component with all text in a messages object; no localisation library, inline styles, no shop design |
| `src/brew.test.ts` | ready | unit tests for C-1, C-2, C-3 |
| `src/brew.ts` | ready | pure calculate(method, amount) with typed refusals; one recipe table whose ratios, absorption and limits are assumed defaults |
| `src/main.tsx` | throwaway | mounts the component on the prototype page |
| `tsconfig.json` | throwaway | strict TS config for the spike |
| `vite.config.ts` | throwaway | Vite + Vitest (jsdom) config |
