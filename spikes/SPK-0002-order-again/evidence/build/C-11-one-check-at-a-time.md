# C-11. One check at a time on the list, and none after leaving it

Holds, in Vitest with mocked APIs (commit `7f027f7`).

`OrderListPage.tsx`: `checkRef` holds the running check's `AbortController`;
`orderAgain` returns at once while one runs; every row's "Order again" is
`disabled` while the notice is `checking`; an effect's cleanup aborts the check
on unmount, and nothing is done after an abort.

| Test (`OrderListPage.test.tsx` › C-11) | What it shows |
|---|---|
| disables every row's "Order again" while one check runs | Three rows, order #8 held back: all three buttons disabled; a click on #10 makes no second request (1 held request); after the answer all enabled again. |
| aborts the check when the customer leaves, and does nothing when it would have answered | Check of #10 (orderable) held back; the customer goes to `/products`; the request's signal is aborted; when the answer comes, the location stays `/products`. |

Broken on purpose (removed the unmount abort): the second test failed. With the
signal assertion also taken out, it failed on the location: "Expected /products,
Received /orders/new?from=10", which is go 1's bug. Restored.
