# C-15. The list's hand-over notice is shown once

Holds, in Vitest with `MemoryRouter` (commit `7f027f7`).

`OrderListPage.tsx`: when it was opened with a handed-over notice, an effect
calls `navigate(pathname + search, { replace: true, state: null })` once; the
notice stays in the page's state.

| Test (`OrderListPage.test.tsx` › C-15) | What it shows |
|---|---|
| shows it, focuses it, and drops it from its history entry | The notice is shown; a `useLocation` probe sees `state` `null` afterwards, the path still `/orders`. |
| is not shown again when the customer comes back to that entry | After that, to `/products` and back (`navigate(-1)`): the list renders again on the same entry with the status region empty. |

Broken on purpose (removed the `navigate(…, { replace: true, state: null })`):
both tests failed (the probe still showed the `nothingOrderable` state). Restored.
