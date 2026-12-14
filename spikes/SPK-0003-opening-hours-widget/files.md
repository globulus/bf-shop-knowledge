# SPK-0003: the prototype's files

`ready` can be taken over as it is, `needs work` with what it says, `throwaway` not at all.

| File | Mark | What to know |
|---|---|---|
| `.gitignore` | ready | ignores node_modules and build output |
| `README.md` | needs work | owner's guide to the snippet and hours format; not yet tried by a non-developer |
| `SPIKE.md` | ready | install, test and demo instructions for the prototype |
| `demo/index.html` | throwaway | demo host page with hostile styles and four widgets, for a person to open from disk |
| `demo/sample-hours.json` | throwaway | made-up hours for a made-up Zagreb cafe |
| `package-lock.json` | ready | lockfile for jsdom |
| `package.json` | ready | scripts running the tests under two TZ values; jsdom dev dependency |
| `src/opening-hours.js` | needs work | whole widget as one pasteable classic script (zone helpers, evaluator, en/hr text, custom element); right for every tested case, but needs real-browser runs, a test for the overlapping-periods rule and a decision on the Croatian wording |
| `test/c1-timezone.test.js` | ready | C-1 zone and DST table, run under two device zones |
| `test/c2-c3-hours.test.js` | ready | C-2 hours-format cases and C-3 next-change/look-ahead cases |
| `test/c4-embed.test.js` | ready | C-4 hostile host page, no network, two widgets, invalid hours, size (jsdom) |
| `test/c5-c6-element.test.js` | ready | C-5 mock-timer flip and wake, C-6 role=status, lang and hour-cycle on the element (jsdom) |
| `test/c6-text.test.js` | ready | C-6 en/hr wording and 12/24-hour unit tests |
| `test/dom.js` | ready | jsdom host-page harness with network stubs and timer counting |
| `test/helpers.js` | ready | shared test helpers (loads the widget, fixed instants) |
