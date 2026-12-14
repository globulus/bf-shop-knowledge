# SPK-0003: Opening hours widget — plan

Effort: `poc`. Greenfield. Sources: `notes/note-1.md`, `fit.md`,
`research.md`. No `questions.md` answers yet; where a question is open
(see the end), the plan goes with the suggested answer.

## Question

Can one self-contained client-side widget, pasted into any web page, tell a
visitor correctly whether the cafe is open now and when that changes next,
from weekly hours plus holiday exceptions, with no server behind it?
(`fit.md`, "What is asked".)

- **Yes looks like:** one script plus inline hours data, no network
  request, that gives the right status and next change in the cafe's own
  time zone for every case in the claims below, including daylight saving
  days and a visitor in another time zone, and keeps the page and itself
  apart.
- **No looks like:** the right answer needs something the browser alone
  can't give: a bundled time zone database, a trusted server clock, or a
  library too large or licensed too tightly to paste into a page. Or the
  hours format can't hold a real cafe's week without code changes.

## Claims

Riskiest first. Every claim is proven by tests the builder writes and runs
with Node's built-in test runner. "Now" is always passed in as a fixed
instant, never read from the machine, so each test is repeatable.

**C-1. Status and next change are right in the cafe's time zone, whatever
the device's zone, across daylight saving.** (`fit.md` item 1.)
Proof: an evaluator test table for a cafe in `Europe/Zagreb`, run twice,
once with `TZ=UTC` and once with `TZ=America/Los_Angeles` in the
environment. Both runs pass with the same expected results. The table
includes at least:
- an ordinary weekday instant inside and outside hours;
- the spring change (2026-03-29: 02:00 local does not exist) with hours
  that open or close at a time near it, and an "opens in" crossing it;
- the autumn change (2026-10-25: 02:00–03:00 local happens twice) with
  hours that close at 02:30;
- the expected next-change instants given as UTC, so a one-hour slip fails.
The rule for a local time that doesn't exist is "move forward to the first
valid minute"; for one that happens twice, "take the earlier". Tests show
both.
It fails if any expected status or instant differs, or the two runs
disagree.

**C-2. The hours format holds a real cafe's week.** (`fit.md` item 3.)
Proof: evaluator tests, one per case, each with a fixed "now" and the
expected status and next change:
- a closed weekday;
- a split day (08:00–12:00, 14:00–20:00), "now" in the break;
- a range past midnight (Fri 18:00–02:00), "now" Saturday 01:00 shows open,
  closing 02:00;
- an exception that closes one date;
- an exception that gives one date other hours;
- a closed date range (a summer break of three weeks).
An exception wins over the weekly hours on its date. It fails if any case
gives the wrong status or next change, or a case can't be written in the
format.

**C-3. The next change is always found, or the widget says plainly that it
isn't.** (`fit.md` item 4.)
Proof: evaluator tests:
- during the three-week break, the next change is the opening after it;
- Sunday evening with Monday closed, the next opening is Tuesday;
- a schedule with no open time at all returns "no next change", and the
  widget shows "Closed" with no time.
Look-ahead limit: 400 days. It fails on a wrong instant, a hang, or an
exception thrown.

**C-4. One pasted snippet works on a page it doesn't control, with no
network.** (`fit.md` items 5 and 6.)
Proof: DOM tests that load a host page containing the snippet: a
`<script>` with the widget and an `<opening-hours>` element holding its
hours as a `<script type="application/json">` child.
- The host page has hostile styles: `span { display: none }` and a rule
  for a class with the same name as one the widget uses inside
  (`.status { display: none }`). The widget's text is still shown from its
  shadow root, its own styles apply, and a host element with that class
  keeps the host's style. (Inherited font and colour do pass in, by
  design: `research.md` §5.)
- The widget makes no network request: the tests replace `fetch` and
  `XMLHttpRequest` with stubs that fail the test if called.
- Two widgets with different hours on one page show different results.
- Invalid hours JSON: the element shows a short "Hours unavailable" text,
  logs one console error, and the rest of the page's scripts still run
  (a host script after it sets a flag the test reads).
- The snippet (widget script, unminified, plus the sample hours) is under
  50,000 characters, the smallest paste limit in `research.md` §4. A test
  reads the file sizes.
It fails if any of these doesn't hold.

**C-5. The display stays current on an open page.** (`fit.md` item 8.)
Proof: DOM tests with Node's mock timers and an injected clock:
- the element schedules one timer to the next change; advancing the clock
  and timers past it flips "Open" to "Closed" and shows the new next change;
- a `visibilitychange` event after the clock jumped forward (the device
  slept) re-renders the right status at once.
It fails if the text is stale after either.

**C-6. Status is text a screen reader reads, in the cafe's language.**
(`fit.md` items 9 and 10.)
Proof: DOM tests:
- the status is a word in the text ("Open" / "Closed"), not only a colour,
  in an element with `role="status"`;
- with `lang="en"` the next change reads like "Closes at 20:00" or
  "Opens Tuesday at 08:00"; with `lang="hr"` the same instants read in
  Croatian, with day names from `Intl`;
- times are 24-hour or 12-hour as the element's `hour-cycle` attribute
  says.
It fails if a status has no text, or the language switch leaves English
words behind.

Not a claim: the visitor's clock being right (`fit.md` item 2). No serverless
widget can check it. It goes under **What is faked**.

## What is built

Stack: plain JavaScript (ES modules, ES2020), no framework, no build step,
no runtime dependency. Time zone work with `Intl.DateTimeFormat`
(`formatToParts` with `timeZone`), as `research.md` §1 found it supported;
not Temporal, which Safari doesn't ship (`research.md` §1). Tests with
`node:test` and `node:assert`. DOM tests with the repo's DOM test
environment if it has one, otherwise `jsdom` (see **Allowed**).

Chosen over the alternatives in `research.md`:
- not `opening_hours` (OSM): LGPL-3.0, three dependencies, holiday data
  from an outside service (`research.md` §3);
- not schema.org JSON-LD as the input: ranges past midnight and overlapping
  blocks are unclear in it (`research.md` §2). The widget's own format can
  be exported to it later.

Parts, in order:

1. **Zone helpers** (for C-1). `src/zone.js`: wall-clock parts of an
   instant in a named zone; the instant of a given local date and time in a
   zone, with the gap and overlap rules of C-1. Unit tests first.
2. **Hours format and evaluator** (for C-1, C-2, C-3). `src/hours.js`:
   `evaluate(hours, nowInstant)` returns `{ open, nextChange, nextState }`.
   Hours format, JSON:
   ```json
   {
     "timeZone": "Europe/Zagreb",
     "weekly": {
       "mon": [], "tue": [["08:00","12:00"],["14:00","20:00"]],
       "fri": [["18:00","02:00"]]
     },
     "exceptions": [
       { "date": "2026-12-25", "hours": [] },
       { "date": "2026-12-24", "hours": [["08:00","14:00"]] },
       { "from": "2026-08-01", "to": "2026-08-21", "hours": [] }
     ]
   }
   ```
   A missing day is closed. A range whose end is earlier than its start
   ends the next day. Tests for C-1 to C-3, run under two `TZ` values.
3. **Text** (for C-6). `src/text.js`: turns an evaluation into the words
   shown, for `en` and `hr`, with `Intl` for day names and times. Pure
   function, unit tested.
4. **Custom element** (for C-4, C-5, C-6). `src/widget.js`: defines
   `<opening-hours>`, reads its JSON child, renders into an open shadow
   root, schedules the next refresh, listens for `visibilitychange`.
   Optional `now` hook for tests only.
5. **Demo page** `demo/index.html`: a page with hostile styles and two
   widgets, for a person to open from disk in a browser. Not a proof by
   itself.
6. **README** in the prototype: the snippet to paste and the hours format,
   written for a cafe owner.

## What is faked

- **The clock.** The widget trusts the visitor's device clock. A clock that
  is hours off gives a wrong answer, and nothing shows it.
- **The hours.** Made-up hours for one made-up cafe in `Europe/Zagreb`.
- **Public holidays.** Not computed. The owner lists each closed or
  changed date or range by hand. No Easter rule, no country calendar.
- **Editing the hours.** The owner edits JSON in the snippet. No editor
  form, no hosted dashboard, no validation beyond "Hours unavailable".
- **Real browsers and real site builders.** Tests run in Node with a
  simulated DOM. Nobody checks Wix (iframe embed), Squarespace, WordPress,
  Webflow or Shopify, nor a host with a strict Content Security Policy.
  Safari's `Intl` time zone behaviour is assumed from `research.md` §1, not
  tested. The demo page is there for a person to look at, not a test.
- **Languages.** `en` and `hr` only, as proof that wording is not fixed.
- **Look.** A plain default style; no theming beyond inherited font and
  colour.
- **Left out:** sunrise/sunset hours, "open 24 hours" as a special case,
  more than one location per widget, structured data (JSON-LD) output.

## Allowed

- Dev dependency `jsdom`, only if the prototype repo has no DOM test
  environment already. Nothing else.
- No runtime dependency. No migration. No API: the widget calls no
  endpoint.
- Running the tests with the `TZ` environment variable set, as C-1 needs.
- Nothing not listed here.
