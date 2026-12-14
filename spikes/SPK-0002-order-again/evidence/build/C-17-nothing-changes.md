# C-17. Nothing changes for whoever doesn't re-order

Holds (commit `7f027f7`).

- `npm test`: 6 files, 84 tests passed (`C-all-vitest-results.json`); `main`'s
  own tests are among them, unchanged.
- `npm run lint`: no output, exit 0.
- `npm run build`: `tsc -b && vite build` clean; `tsconfig.node.json` includes
  `e2e/`, so `e2e/reorder.spec.ts` is type-checked.
- `git diff 38105a3 --stat` on `src/pages/ProductListPage.test.tsx`,
  `src/lib/cart.test.ts`, `src/lib/money.test.ts`, `e2e/orders.spec.ts`,
  `e2e/products.spec.ts`, `openapi/`, `src/api/generated/`,
  `package-lock.json`, `package.json`, `src/lib/customer.ts`, `.github/`: no
  change.
- `git diff 38105a3 -U0` on `src/pages/OrderFormPage.test.tsx` and
  `src/pages/OrderListPage.test.tsx`: the only removed lines are 7 import lines
  (`render, screen` and others, widened); every other change is added
  `describe` blocks.
- `e2e/reorder.spec.ts` was written, not run: no stack.

The plain form's markup is as on `main`: `aria-busy` and `disabled` are only
rendered while a `?from=` check runs (React leaves out `disabled={false}` and
`aria-busy={undefined}`).
