# C-6: status is text a screen reader reads, in the cafe's language

**Holds**, `test/c6-text.test.js` (the words) and
`test/c5-c6-element.test.js` (the element, in jsdom). Not checked with a
real screen reader.

The status is a word ("Open" / "Closed") inside
`<span class="wrap" role="status">` in the shadow root. The coloured dot is
decoration next to the word, never the only signal.

The same instants, in both languages (times in the cafe's zone, Zagreb):

| Now (Zagreb) | `lang="en"` | `lang="hr"` |
|---|---|---|
| Tue 13 Jan 16:00 | Open · Closes at 20:00 | Otvoreno · Zatvara u 20:00 |
| Tue 13 Jan 13:00 | Closed · Opens at 14:00 | Zatvoreno · Otvara u 14:00 |
| Sun 18 Jan 19:00 | Closed · Opens Tuesday at 08:00 | Zatvoreno · Otvara: utorak, 08:00 |
| Fri 16 Jan 23:00 | Open · Closes Saturday at 02:00 | Otvoreno · Zatvara: subota, 02:00 |
| Mon 3 Aug 10:00 (break) | Closed · Opens on August 22 at 09:00 | Zatvoreno · Otvara: 22. kolovoza, 09:00 |
| no open time | Closed | Zatvoreno |
| invalid hours | Hours unavailable | Radno vrijeme nije dostupno |

Each Croatian test also checks that no English word (Open, Closes, at, on,
day or month names, AM/PM) is left. Day and month names come from `Intl`.

`hour-cycle="h12"`: "Opens at 2:00 PM", "Opens Tuesday at 8:00 AM",
"Closes at 8:00 PM". The default is 24-hour.

Language: the element's `lang`, else the nearest ancestor's (tested:
`<html lang="hr-HR">` gives Croatian), else English. An unsupported language
(`de`) falls back to English.

## A wording decision to review

`Intl` gives Croatian day names in the nominative ("utorak", "subota"), and
"u" + day needs the accusative ("u subotu", "u srijedu", "u nedjelju"). To
avoid wrong grammar without a hand-written table, other-day texts read
"Otvara: utorak, 08:00" (Opens: Tuesday, 08:00). A Croatian speaker should
judge whether that reads well enough or whether a seven-word accusative
table is wanted.
