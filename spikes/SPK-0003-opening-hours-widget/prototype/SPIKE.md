# SPK-0003 prototype: opening hours widget (effort `poc`)

Plain JavaScript, no build step, no runtime dependency. One dev dependency:
`jsdom`, for the DOM tests. Needs Node 22 or later (built with Node 24).

## Install

```sh
npm install
```

## Run the claims' tests

```sh
npm test
```

This runs every test twice: once with `TZ=UTC` and once with
`TZ=America/Los_Angeles` (C-1 needs both). One zone alone:

```sh
npm run test:utc
npm run test:la
```

"Now" is always a fixed instant passed in by the test; nothing reads the
machine's clock. No seeding: the sample hours are in `demo/sample-hours.json`.

| Claim | Tests |
|---|---|
| C-1 time zone and DST | `test/c1-timezone.test.js` |
| C-2 hours format, C-3 next change | `test/c2-c3-hours.test.js` |
| C-4 embedding, no network, size | `test/c4-embed.test.js` |
| C-5 stays current | `test/c5-c6-element.test.js` |
| C-6 text, language, screen reader | `test/c6-text.test.js`, `test/c5-c6-element.test.js` |

## Look at it

Open `demo/index.html` straight from disk in a browser (double-click it, or
`open demo/index.html` on macOS). It is a host page with hostile styles and
four widgets: Zagreb in English and Croatian, New York with 12-hour times, and
one with broken hours. It uses your real clock, so what it shows depends on
when you look. It is not a proof by itself.

## Files

- `src/opening-hours.js`: the whole widget, a classic script to paste inline.
  Sections: zone helpers, hours format and evaluator, text, custom element.
  The pure parts are on `globalThis.OpeningHours` for the tests.
- `demo/sample-hours.json`: made-up hours of a made-up cafe.
- `demo/index.html`: the demo host page.
- `README.md`: for the cafe owner: the snippet and the hours format.
- `test/`: `node:test` tests; `helpers.js` and `dom.js` are shared helpers.

## Faked

The device clock is trusted. Hours are made up. Public holidays are listed by
hand. Tests run in jsdom, not in real browsers or site builders.
