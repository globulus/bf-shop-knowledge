# C-10. A service that doesn't answer leaves no one stuck

Holds, in Vitest with fake timers and held-back answers (commit `7f027f7`).
Real services were not run; how long real lookups take is not measured.

`src/lib/reorder.ts`: `REORDER_TIMEOUT_MS = 10_000`, one constant.
`withTimeLimit` gives each request (the old order, each lookup) its own
`AbortController`, aborted by a `setTimeout` at the limit or by the caller's
signal, and passes `signal` to openapi-fetch (which hands it to `fetch`). It also
races the request against the abort, so the wait ends even when a request
doesn't honour the signal (the tests' held-back mocks don't). `setTimeout` was
picked over `AbortSignal.timeout` because Vitest's fake timers drive it.

| Test | What it shows |
|---|---|
| `reorder.test.ts` › loadReorder: time limit and abort › makes a product whose lookup never answers "couldn't be checked"… | Not settled at 9 999 ms, settled at 10 000 ms; Decaf "couldn't be checked", grinder in the cart. |
| › gives the fallback error when the old order never answers | `{ ok: false, error: 'Could not load order #9.' }` |
| › aborts the request's signal at the limit | The signal passed to `ordersApi.GET` is aborted at 10 s. |
| › says it was aborted when the caller aborts… | Caller abort → `{ ok: false, aborted: true }`; no lookups after. |
| `OrderFormPage.test.tsx` › C-10 › makes a stuck product lookup "couldn't be checked"… | Form busy at 9 999 ms, filled at 10 s with Decaf named "couldn't be checked". |
| › gives "Could not load order #N." when the old order does not answer, and ignores a late answer | Error at 10 s, inputs enabled and empty; the late answer changes nothing. |
| `OrderListPage.test.tsx` › C-10 › says "Checking order #N…" until the limit… | "Checking order #8…" and the button disabled at 9 999 ms; at 10 s "Could not load order #8.", the status region empty, the button enabled; the late answer changes nothing. |

Broken on purpose (the timer no longer aborts), together with four other
breaks in one run (12 tests failed, output truncated): seen failing were the
three `loadReorder` tests (timeouts, "expected false to be true") and the
form's stuck-lookup test (`aria-busy` still "true"). The other two C-10 page
tests' failure was not seen in the truncated output. Restored.

Note: the limit is per request, so the usual path can wait up to 2 × 10 s (the
old order, then the lookups in parallel).
