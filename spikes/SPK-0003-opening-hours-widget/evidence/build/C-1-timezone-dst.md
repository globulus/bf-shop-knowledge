# C-1: right in the cafe's time zone, whatever the device's zone, across DST

**Holds.** `test/c1-timezone.test.js`, run by `npm test` twice: with
`TZ=UTC` and with `TZ=America/Los_Angeles`. The same 17 tests pass in both
runs, with the same expected values. The first test checks that the run
really is in that zone (`getTimezoneOffset()` is 0, then 480).

Only `Intl.DateTimeFormat(...).formatToParts` with `timeZone` is used. No
time zone database is bundled, and Temporal isn't used.

Cafe zone: `Europe/Zagreb` (CET = UTC+1, CEST = UTC+2). Expected instants are
written in UTC, so a one-hour slip fails.

| Case | Hours | Now (UTC) | Expected | Next change (UTC) |
|---|---|---|---|---|
| winter weekday, inside | Mon–Fri 08–20 | 2026-01-14 10:00 | open | 2026-01-14 19:00 (closes) |
| winter weekday, after | Mon–Fri 08–20 | 2026-01-14 19:30 | closed | 2026-01-15 07:00 (opens) |
| summer weekday, inside | Mon–Fri 08–20 | 2026-07-15 10:00 | open | 2026-07-15 18:00 |
| summer weekday, before | Mon–Fri 08–20 | 2026-07-15 05:00 | closed | 2026-07-15 06:00 |
| spring: opens 02:30, which doesn't exist on 29 Mar | Sun 02:30–10:00 | 2026-03-29 00:30 | closed | 2026-03-29 01:00 (= 03:00 CEST) |
| spring: open from the moved opening | Sun 02:30–10:00 | 2026-03-29 01:00 | open | 2026-03-29 08:00 |
| spring: closes 02:30, which doesn't exist | Sat 22:00–02:30 | 2026-03-29 00:30 | open | 2026-03-29 01:00 (= 03:00 CEST) |
| spring: "opens in" crossing the change | Sun 09–17 | 2026-03-28 22:00 | closed | 2026-03-29 07:00 (09:00 CEST) |
| autumn: before the first 02:30 | Sat 20:00–02:30 | 2026-10-25 00:15 | open | 2026-10-25 00:30 (first 02:30, CEST) |
| autumn: after the first 02:30 | Sat 20:00–02:30 | 2026-10-25 00:45 | closed | 2026-10-31 19:00 |
| autumn: in the repeated hour (02:15 CET) | Sat 20:00–02:30 | 2026-10-25 01:15 | closed | 2026-10-31 19:00 |
| autumn: "opens in" crossing the change | Sun 09–17 | 2026-10-24 22:00 | closed | 2026-10-25 08:00 (09:00 CET) |

Rules, each with its own test:

- A local time that doesn't exist moves forward to the first valid minute:
  2026-03-29 02:30 and 02:00 both give 01:00Z (03:00 CEST). 01:59 gives 00:59Z.
- A local time that happens twice takes the earlier: 2026-10-25 02:30 gives
  00:30Z (CEST), not 01:30Z.

Test output (excerpt; the full run is in the report):

```
> TZ=UTC node --test "test/*.test.js"
✔ C-1: the device zone is the one the run asked for
✔ C-1: spring: opening at 02:30 (gap) moves to 03:00 CEST (device TZ=UTC)
✔ C-1: autumn: closed in the repeated hour (02:15 CET) (device TZ=UTC)
...
> TZ=America/Los_Angeles node --test "test/*.test.js"
✔ C-1: the device zone is the one the run asked for
✔ C-1: spring: opening at 02:30 (gap) moves to 03:00 CEST (device TZ=America/Los_Angeles)
✔ C-1: autumn: closed in the repeated hour (02:15 CET) (device TZ=America/Los_Angeles)
ℹ tests 63  ℹ pass 63  ℹ fail 0   (each run)
```

What this does not show: Safari and older browsers. Their `Intl` was not
tested; the tests ran in Node 24 (V8/ICU).
