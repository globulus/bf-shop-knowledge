# C-3: the next change is always found, or it plainly isn't

**Holds.** `test/c2-c3-hours.test.js`, `test/c5-c6-element.test.js`.

| Case | Now | Result |
|---|---|---|
| during the three-week break | Sat 1 Aug 12:00 Zagreb | next change 2026-08-22T07:00Z (Sat 22 Aug 09:00, the opening after it) |
| Sunday evening, Monday closed | Sun 18 Jan 19:00 Zagreb | next change 2026-01-20T07:00Z (Tuesday 08:00) |
| no open time at all | any | `{ open: false, nextChange: null, nextState: null }`, in about 1 ms |
| closed until 31 Dec 2026, open Mondays | 2 Jan 2026 | found: 2027-01-04T07:00Z (about 367 days ahead) |
| closed until 30 Jun 2028 | 2 Jan 2026 | beyond 400 days: `nextChange: null` |
| widget, no open time at all | — | shows "Closed", no time, no console error |

Look-ahead limit: 400 days (`OpeningHours.LOOKAHEAD_DAYS`). The search walks
day by day from yesterday (a range from yesterday may still be running) and
stops at the first change. There is no unbounded loop. The one other loop
(moving a non-existent local time forward) is capped at 24 hours of minutes.

When nothing is found, the widget checks again in 24 hours, so a page left
open finds an opening that comes into the 400-day window later.
