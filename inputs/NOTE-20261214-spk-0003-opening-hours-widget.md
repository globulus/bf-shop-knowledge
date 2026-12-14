---
date: 2026-12-14
type: document
language: en
client_people: []
our_people:
  - "globulus"
corrects: null
---

# Opening hours widget (from spike SPK-0003)

A research spike tried this idea before anything was planned: on its own, without a look at this product's requirements, decisions or code, at effort `poc`. Everything of it is in `spikes/SPK-0003-opening-hours-widget/`.

How to read this note:

- **What was asked** and **Decided** are what people said. Requirements come from these.
- **Assumed** is what the spike's agents suggested and nobody put in their own words. Treat each as a gap that is still open, with a suggestion.
- **What the spike found** says what is possible, what it takes and what is not settled. It is evidence, never a wish: what the prototype happens to do is no requirement, and its look is no design, unless What was asked or Decided says so.
- Requirements that cite this note have code to start from: Globuli hands the prototype to their planner (D-1001). Keep the note among their `sources`.

## What was asked

`spikes/SPK-0003-opening-hours-widget/notes/note-1.md`:

> A small widget a cafe could put on any web page: it shows whether the cafe is open right now and when it opens or closes next, from a list of opening hours with exceptions for holidays. It should work without any server.

## Decided

Nothing beyond what was asked.

## Assumed

- Should holidays be dates the cafe owner lists by hand each year, or should the widget know a country's public holidays (including Easter-based ones) by itself? Suggested: The owner lists closed or changed dates and date ranges by hand
- Who changes the hours, and is editing a small block of text (JSON) inside the pasted snippet acceptable for them? Suggested: Yes: the owner or their web person edits the text in the snippet, guided by a README
- For a visitor in another time zone, should the times shown be the cafe's local times? Suggested: The cafe's local times only (e.g. 'Opens at 08:00')
- Which languages must the widget speak first? Suggested: English and Croatian

## What the spike found

## SPK-0003: Opening hours widget — report

### Answer

Can one self-contained client-side widget, pasted into any web page, tell a
visitor whether the cafe is open now and when that changes next, from weekly
hours plus holiday exceptions, with no server? **Yes, in Chrome and in Node,
on made-up data.** The browser's own `Intl` is enough to work in the cafe's
time zone across daylight saving. No time zone database, library or server
is needed. The whole snippet is 15,825 characters with no network request
and no runtime dependency. Not yet shown: Safari and Firefox, site builders,
hosts with a strict Content Security Policy, and a real screen reader. Check
these before anyone relies on the widget.

### What was shown

All six claims of `plan.md` hold. The builder's 63 tests pass 63/63 under
`TZ=UTC` and 63/63 under `TZ=America/Los_Angeles` (`build.md`; re-run by the
tester, `tests.md`). The tester also checked the demo in real Chrome.

| Claim | Result | What shows it |
|---|---|---|
| C-1 right in the cafe's zone, whatever the device zone, across DST | holds | `prototype/test/c1-timezone.test.js`; table in `evidence/build/C-1-timezone-dst.md` (spring gap 2026-03-29 and autumn overlap 2026-10-25, expected instants in UTC). Tester repeated the spring and autumn cases in Chrome and got the same instants (`tests.md`). In Chrome the device zone was Zagreb only. Other device zones were tested in Node only. |
| C-2 the hours format holds a real cafe's week | holds | `prototype/test/c2-c3-hours.test.js`: a closed day, a split day, past midnight, a one-date closure, one date with other hours, a three-week break. `evidence/build/C-2-hours-format.md`. |
| C-3 the next change is always found, or it plainly isn't | holds | `prototype/test/c2-c3-hours.test.js`: after the break, Sunday → Tuesday, an empty schedule shows "Closed" with no time, 400-day limit. `evidence/build/C-3-next-change.md`. |
| C-4 one pasted snippet works on a hostile page with no network | holds in jsdom and Chrome | `prototype/test/c4-embed.test.js`, `evidence/build/C-4-embedding.md`. In Chrome: `span{display:none}` and `.status{display:none}` didn't hide the widget; the network list held only the page and script; broken hours showed "Hours unavailable" with one console error, and the host script still ran. Screenshot: `evidence/C-4-demo-hostile-page.png`. |
| C-5 the display stays current on an open page | holds | `prototype/test/c5-c6-element.test.js` (mock timers flip Open → Closed; `visibilitychange` after a clock jump), `evidence/build/C-5-stays-current.md`. In Chrome the tester moved the `now` hook and fired `visibilitychange`, and the text updated at once. Only jsdom showed the real timer path. |
| C-6 the status is text a screen reader can read, in the cafe's language | holds in jsdom and Chrome | `prototype/test/c6-text.test.js`, `prototype/test/c5-c6-element.test.js`, `evidence/build/C-6-text-language.md`. `role="status"` with the word Open/Closed. Croatian text has no English left. 12-hour time when asked. Screenshot: `evidence/C-6-demo-phone-width.png` (the tester couldn't confirm it is phone width). |

I also ran the test files in this run, without `TZ` set and without
`npm install`. The C-1, C-2, C-3 and C-6 text tests passed (47 tests). The
zone-guard test failed as designed, since it asks for one of the two `TZ`
values. The two jsdom files couldn't load because `jsdom` isn't installed in
this worktree. The test results this report relies on are the builder's and
the tester's two-zone runs, not this run.

### What was not

The plan listed these as faked or left out:

- **Real browsers other than Chrome.** Safari's and Firefox's `Intl` time
  zone handling and shadow DOM were not tested. Safari support comes from
  `research.md` §1 alone.
- **Site builders and strict CSP.** Nobody tried Wix (iframe embed),
  Squarespace, WordPress, Webflow or Shopify. A Content Security Policy
  without `'unsafe-inline'` or a matching hash blocks an inline script
  (`evidence/build/C-4-embedding.md`).
- **A real screen reader** (VoiceOver, NVDA). Only `role="status"` and the
  text were checked.
- **The visitor's clock.** The widget trusts it. A clock that is hours off
  gives a wrong answer, and nothing shows it.
- **Public holidays.** Not computed. The owner lists each date or range by
  hand (`questions.md` answer 1).
- **Editing the hours.** The owner edits JSON in the snippet (`questions.md`
  answer 2). Only the "Hours unavailable" fallback catches mistakes. Nobody
  who isn't a developer has tried the README.
- **Data and languages.** One made-up Zagreb cafe and one made-up New York
  diner. English and Croatian only.
- **Left out:** "open 24 hours", sunrise/sunset hours, more than one location
  per widget, JSON-LD output.

Things nobody looked at, or that are open:

- **Two overlapping exception periods.** The one listed last wins. No test
  covers this (`build.md`).
- **A host rule aimed at the element itself** (`opening-hours { display:
  none }`) and real layout under host `!important` rules were not checked.
- **The Croatian wording for another day**, "Otvara: utorak, 08:00" ("Opens:
  Tuesday, 08:00"), avoids a grammar error but needs a Croatian speaker to
  judge it (`evidence/build/C-6-text-language.md`).
- **The builder's own rule:** a range belongs to the date it starts on. So
  Friday 18:00–02:00 still runs into the first day of a closed period, and
  an exception replaces only the ranges that start on its date. This is
  tested and in the README, but the plan didn't decide it (`build.md`).

### What it would take

To build it for real:

1. **Cross-browser runs.** Run the C-1 to C-3 test cases and the demo in
   Safari (macOS and iOS), Firefox and Chrome, for example with a browser
   test runner. That would be a new dev dependency. This is the biggest
   risk left: the answer rests on Safari's `Intl` behaving like V8's.
2. **Embedding on real hosts.** Try the snippet on the site builders the
   cafes actually use. Decide what to offer where inline scripts are blocked:
   a hosted static script file (a CSP source to allow), a published hash, or
   an iframe version.
3. **A way to make the hours that isn't hand-edited JSON**, if owners can't
   edit JSON safely: for example a static page with a form that writes the
   snippet. That page can stay serverless.
4. **Finish the rules:** a test for overlapping periods, the Croatian
   wording, and whether to add "open 24 hours".
5. **Accessibility check** with VoiceOver and NVDA.

What can be taken over (`files.md`): the tests, the test helpers and the
package setup are ready. `src/opening-hours.js` needs the work above, but
its logic is right for every tested case. `README.md` needs a non-developer
to try it. The demo files are throwaway.

The widget is one classic script, not the four ES modules the plan named.
Without a build step or hosted files, modules can't be pasted inline
(`build.md`). Real work should keep it pasteable this way, or add a build
step that produces one file.

### What to decide

- **Croatian text for another day.** Keep "Otvara: utorak, 08:00", or add a
  seven-word accusative table for "Otvara u utorak u 08:00". *Suggestion:*
  ask a Croatian speaker, and add the table if the current text reads badly.
- **Which hosts must work.** The plain-HTML inline snippet works, but CSP and
  site builders weren't tried. *Suggestion:* list the two or three site
  builders the target cafes use, and test those first.
- **Where an exception's date applies.** The prototype says a range belongs
  to the day it starts on, so Friday night runs into a holiday's first two
  hours. *Suggestion:* keep it. It is predictable, and the owner can close
  the day before as well.
- **Who edits the hours.** It stays JSON in the snippet (`questions.md`
  answer 2) unless owners fail at it. *Suggestion:* have one owner try the
  README before building a form.
