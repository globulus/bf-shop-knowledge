# SPK-0003 build report: Opening hours widget (poc)

Run: RUN-20261214T115748Z-spike-builder. Branch `spike/SPK-0003`, greenfield
repo, nothing pushed.

## What I was asked to do

Build the prototype the plan describes, at effort `poc`: a self-contained,
client-side `<opening-hours>` widget that says whether a cafe is open now and
when that changes next, from weekly hours plus hand-listed exceptions, with
no server. Prove claims C-1 to C-6 with `node:test` tests, riskiest first.
The answers in `questions.md` were all the suggested ones (dates by hand,
JSON in the snippet, the cafe's local times only, en + hr).

## What I did

Commits, in order:

1. `8f69d76` `.gitignore` (node_modules, builds).
2. `ffc0759` zone helpers and evaluator, plus the C-1 tests. This was the
   riskiest claim, so it came first, and it held.
3. `29d1ed9` C-2 and C-3 tests.
4. `b685c41` the custom element, plus the C-4, C-5 and C-6 tests (jsdom).
5. `c8812f8` demo host page, owner README, `SPIKE.md`, one more C-2 test.

Result: **`npm test` passes 63 of 63 tests under `TZ=UTC` and 63 of 63 under
`TZ=America/Los_Angeles`.** I ran it last after the final commit. Every claim
holds as the plan defines its proof.

| Claim | Verdict | Evidence (in the spike's `evidence/build/`) |
|---|---|---|
| C-1 cafe's zone, any device zone, DST | holds | `C-1-timezone-dst.md` |
| C-2 hours format | holds | `C-2-hours-format.md` |
| C-3 next change found or plainly not | holds | `C-3-next-change.md` |
| C-4 pasted snippet, hostile page, no network, size | holds in jsdom | `C-4-embedding.md` |
| C-5 stays current | holds in jsdom | `C-5-stays-current.md` |
| C-6 screen-reader text, en/hr, 12/24 h | holds (jsdom for the DOM part) | `C-6-text-language.md` |

So the spike's question gets a **yes**, within the plan's fakes. Browser
`Intl` alone is enough for the zone work: no bundled zone database, no
library, no server. The whole snippet is 15,825 characters, about a third of
the 50,000 limit.

## How to install, run and look at it

From the repo root (also in `SPIKE.md`):

```sh
npm install          # jsdom, the only (dev) dependency
npm test             # all tests, under TZ=UTC then TZ=America/Los_Angeles
npm run test:utc     # one zone only
npm run test:la
```

To look at it, open `demo/index.html` from disk in a browser. It is a host
page with hostile styles and four widgets (Zagreb en, Zagreb hr, New York
12-hour, broken hours). It uses the real clock. No seeding: the sample hours
are `demo/sample-hours.json`.

## What I found, and decisions I made

- **One file, not four modules.** The plan named `src/zone.js`, `hours.js`,
  `text.js` and `widget.js` as ES modules. ES modules can't be pasted
  inline as one snippet without a build step or hosted files, and the plan
  rules out a build step and asks for one pasted snippet (C-4). So the
  widget is one classic script, `src/opening-hours.js`, in four marked
  sections. Node imports it for the tests, and its pure functions are on
  `globalThis.OpeningHours`.
- **Which date a range belongs to.** A range belongs to the date it starts
  on. So Friday 18:00–02:00 still runs to 02:00 on the first day of a closed
  period, and an exception replaces only the ranges that start on its date.
  This is tested and in the README. The plan only said "an exception wins
  on its date".
- **Overlapping exceptions.** A single date wins over a period (tested).
  Between two overlapping periods, the one listed last wins (not tested).
- **Equal start and end** (`["08:00","08:00"]`) is refused. "Open 24 hours"
  is left out by the plan.
- **Croatian wording for another day.** `Intl` gives day names in the
  nominative, so "u" + day would be wrong grammar ("u subota"). Those texts
  read "Otvara: utorak, 08:00" instead. **A Croatian speaker should judge
  it.** The alternative is a small accusative table, which breaks "day names
  from Intl" for seven words.
- **Script before element.** If the owner pastes the script above the
  element, the widget waits for `DOMContentLoaded` (tested).
- **When nothing is found**, the widget checks again every 24 hours.
  Timeouts are capped at 2^31−1 ms.
- **Test hook.** Each element has a `now` property (a function), for tests
  only, as the plan allows.
- **A run hung once.** My first C-4 run didn't end: the widgets' real
  timers kept Node alive. The DOM tests now close their jsdom windows after
  each test. This was a test-harness problem, not a widget bug.
- The demo page was loaded once in jsdom from disk, to check it works. All
  four widgets rendered correctly for the real date (Monday 2026-12-14: the
  Zagreb cafe closed until Tuesday, the New York diner open until 3:00 PM),
  and the host's later script ran. **Nobody opened it in a real browser in
  this run.**

## What I couldn't do, and why

These claims or parts of claims can't be checked from here. The plan lists
them as faked:

- **Real browsers, Safari in particular.** C-1's `Intl` time zone behaviour
  and C-4's shadow DOM isolation were seen in Node 24 and jsdom only.
  Checking them means opening `demo/index.html` in Safari, Firefox and
  Chrome, and running the tests' cases in a real browser (for example a
  Playwright run, which would be a new dependency).
- **Site builders and strict CSP.** An inline script is blocked by a Content
  Security Policy without `'unsafe-inline'` or a matching hash. Wix embeds
  run in an iframe. Checking this needs accounts on those services, which
  this run may not use.
- **A real screen reader** reading the `role="status"` region (VoiceOver or
  NVDA by hand).
- **The visitor's clock** is trusted, as the plan says. Nothing checks it.

## Files handed over

- `src/opening-hours.js`: needs work. The logic is right for every tested
  case. It still lacks real-browser runs, a check of the overlapping-periods
  rule, and a decision on the Croatian wording.
- `test/*.test.js`, `test/helpers.js`, `test/dom.js`: ready.
- `demo/index.html`, `demo/sample-hours.json`: throwaway (made-up data).
- `README.md`: needs work. It is the owner's guide; it needs a person to try
  it.
- `SPIKE.md`, `package.json`, `package-lock.json`, `.gitignore`: ready, for
  the prototype.
