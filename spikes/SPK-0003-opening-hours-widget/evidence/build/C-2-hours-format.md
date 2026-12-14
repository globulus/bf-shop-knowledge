# C-2: the hours format holds a real cafe's week

**Holds.** `test/c2-c3-hours.test.js`. Every case was written in the format
with no code change. Hours: `demo/sample-hours.json` (made-up cafe, Zagreb):

```json
{
  "timeZone": "Europe/Zagreb",
  "weekly": {
    "mon": [],
    "tue": [["08:00", "12:00"], ["14:00", "20:00"]],
    "wed": [["08:00", "12:00"], ["14:00", "20:00"]],
    "thu": [["08:00", "12:00"], ["14:00", "20:00"]],
    "fri": [["08:00", "12:00"], ["18:00", "02:00"]],
    "sat": [["09:00", "14:00"]],
    "sun": [["09:00", "13:00"]]
  },
  "exceptions": [
    { "date": "2026-12-25", "hours": [] },
    { "date": "2026-12-24", "hours": [["08:00", "14:00"]] },
    { "from": "2026-08-01", "to": "2026-08-21", "hours": [] }
  ]
}
```

| Case | Now (Zagreb local) | Result | Next change (Zagreb local) |
|---|---|---|---|
| closed weekday | Mon 19 Jan 11:00 | closed | Tue 20 Jan 08:00 opens |
| split day, in the break | Tue 13 Jan 13:00 | closed | 14:00 opens |
| split day, morning | Tue 13 Jan 10:00 | open | 12:00 closes |
| past midnight | Fri 16 Jan 23:00 | open | Sat 02:00 closes |
| past midnight, Sat 01:00 | Sat 17 Jan 01:00 | open | 02:00 closes |
| after the late close | Sat 17 Jan 02:30 | closed | 09:00 opens |
| exception closes a date | Fri 25 Dec 10:00 | closed | Sat 26 Dec 09:00 opens |
| exception gives other hours | Thu 24 Dec 10:00 | open | 14:00 closes |
| …and wins over the week | Thu 24 Dec 15:00 (week says open) | closed | Sat 26 Dec 09:00 opens |
| closed date range (3 weeks) | Wed 12 Aug 10:00 | closed | Sat 22 Aug 09:00 opens |
| single date inside a period wins | Wed 12 Aug 11:00, date 10–12, period closed | open | 12:00 closes |

Rules decided while building (also in the README):

- A range belongs to the date it starts on. Friday 18:00–02:00 runs to 02:00
  on Saturday 1 August even though 1 August starts the closed period
  (tested: "Friday night before the break runs to 02:00 on 1 Aug").
- A single-date exception wins over a period; between two periods, the one
  listed last wins (the second rule is not tested).
- Start equal to end (`["08:00","08:00"]`) is refused: "open 24 hours" is
  left out by the plan.

Invalid input is refused with a reason, never guessed: missing or unknown
`timeZone`, unknown day key, `"8:00"`, equal start and end, `2026-02-30`, a
period whose `to` is before its `from`.
