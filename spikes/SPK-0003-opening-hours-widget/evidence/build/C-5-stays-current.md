# C-5: the display stays current on an open page

**Holds in jsdom**, `test/c5-c6-element.test.js`. The page's `setTimeout`
goes through Node's `mock.timers`; "now" comes from the element's test-only
`now` hook. The tests count the pending timers.

| Step | Shown | Pending timers |
|---|---|---|
| clock Tue 13 Jan 19:59 Zagreb, `refresh()` | "Open · Closes at 20:00" | 1, delay 60,000 ms |
| clock +60 s, `mock.timers.tick(60000)` | "Closed · Opens Wednesday at 08:00" | 1, delay to Wed 08:00 |

Device sleep:

| Step | Shown |
|---|---|
| clock Tue 20:30, `refresh()` | "Closed" |
| clock jumps to Wed 10:00, no timer fired | still "Closed" (stale, as a frozen timer would leave it) |
| `visibilitychange` (document visible) | "Open · Closes at 12:00" at once, 1 timer pending |

A widget removed from the page clears its timer (0 pending) and stops
listening for `visibilitychange`.

Timer delays are capped at 2^31−1 ms (about 24.8 days), browsers' limit;
past that the widget just checks again. Not tested in a real browser that
throttles background tabs; the `visibilitychange` re-render is the answer
to that, and it is the part tested here.
