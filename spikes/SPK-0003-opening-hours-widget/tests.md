# SPK-0003 test report (spike-tester, effort poc)

Asked: test claims C-1 to C-6 of the opening hours widget, not trusting the builder's report.
Not done: Safari, Firefox, site builders, strict CSP, real screen reader (all faked per plan). I wrote no tests of my own; I checked in real Chrome instead.

## Claims

| Claim | Result | What I did | What I saw |
|---|---|---|---|
| C-1 zone + DST | holds | Opened demo in real Chrome (device zone Europe/Zagreb), called `OpeningHours.evaluate` with Zagreb hours at spring/autumn change instants. Also ran `npm test` under TZ=UTC and TZ=America/Los_Angeles. | Spring: close at 02:30 (gap) gives next change 2026-03-29T01:00Z (03:00 CEST). Autumn: open at 02:15 CEST, closes 00:30Z (earlier of the two 02:30); 02:15 CET is closed, next Mon 08:00 = 07:00Z. Correct. Builder's 63 tests pass in both zones. A non-Zagreb device zone was only run in Node, not in Chrome. Unknown zone throws. |
| C-2 hours format | holds | `npm test`; demo with split day, past-midnight, exceptions loaded in Chrome. | Both runs 63/63; demo evaluated Monday as closed with "Opens Tuesday at 08:00". Only the builder's cases, which match the plan's list. |
| C-3 next change | holds | `npm test`; Chrome evaluate on Monday and across the day. | Next opening found across closed Monday; tests cover break, empty schedule, 400-day limit. (Empty schedule not tried by me in Chrome.) |
| C-4 pasted snippet, hostile page, no network | holds (Chrome) | Opened `demo/index.html` from disk in Chrome. | All 4 widgets visible despite `span{display:none}` and `.status{display:none}`; host's `.status` paragraph stays hidden. Network list: only the html and script, nothing else. Broken-hours widget shows "Hours unavailable", console has exactly one widget error, and host script ran (title suffix set). Screenshot `C-4-demo-hostile-page.png`. One extra console error about a `file:` URL reload comes from the test harness's navigation, not the widget. Size test passes (15.8k chars). |
| C-5 stays current | holds | In Chrome set the element's `now` hook forward and fired `visibilitychange`. | "Closed, Opens Tuesday 08:00" became "Open, Closes at 12:00" at once, then "Closed, Opens Wednesday at 08:00". The timer path was only seen in the builder's jsdom tests; I did not wait for a real timer. |
| C-6 screen-reader text, en/hr, 12/24 h | holds | Read the shadow DOM in Chrome; ran tests. | Each widget has a `role="status"` element with the word Open/Closed. hr widget: "Zatvoreno / Otvara: utorak, 08:00". New York widget: "Open / Closes at 3:00 PM" (12-hour). No English left in hr. Screenshot `C-6-demo-phone-width.png` (see note below). |

## Beyond the claims

- Croatian wording "Otvara: utorak, 08:00" avoids a grammar error but needs a Croatian speaker to judge it (builder said so too).
- The demo page at the 375 px width: the resize call returned without a size, so the screenshot may not be phone width; I did not confirm it.
- Overlapping periods rule is untested (builder said so).

## How it was run

- `npm test` (runs UTC then LA; 63/63 each, no install needed, node_modules present).
- `open demo/index.html` equivalent: Chrome at `file:///.../demo/index.html`, then `evaluate_script` calls on `globalThis.OpeningHours` and the `<opening-hours>` elements.
