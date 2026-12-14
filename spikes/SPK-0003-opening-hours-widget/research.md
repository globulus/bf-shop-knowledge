# SPK-0003 research report

Effort: poc. A few web searches, no page-level verification. Search results are summaries; items marked (memory) are unconfirmed.

## 1. Time zone conversion with built-ins; Temporal?

Yes. `Intl.DateTimeFormat` with `timeZone: 'Europe/Zagreb'` (or `formatToParts`) gives the wall-clock date, weekday and time in a named zone, with DST handled by the browser's tz database. It has been supported in all evergreen browsers for years (memory, not re-verified here; the exact versions were not looked up). Known gaps (memory): you get formatted parts, not date arithmetic, so "next open" needs your own stepping. Around DST transitions, computing a UTC instant from a local time has to be done by hand.
Temporal is not safe to rely on alone. Firefox 139 (May 2025) was the first to ship it. Chrome/Edge ship it from 144 (Jan 2026). TC39 Stage 4 was reached 2026-03-11. Safari: sources disagree (Technology Preview only, or not at all); MDN data dated 2026-10-01 shows no stable Safari or iOS. The interop tracker lists it as limited availability. Use a polyfill or plain `Intl`.
- https://github.com/web-platform-tests/interop/issues/1381
- https://www.thingsaboutweb.dev/en/posts/temporal-api
- https://crosscheck.cloud/blogs/handling-dates-and-timezones-javascript/
Not found: exact per-version Intl timeZone support table. Settled by MDN/caniuse.

## 2. Machine-readable opening-hours formats

Two established formats exist: OSM `opening_hours` (compact text, e.g. "Mo-Fr 08:00-18:00; We off") and schema.org `OpeningHoursSpecification` (JSON-LD, used by Google). From the sources, schema.org handles dated exceptions through `validFrom`/`validThrough` (YYYY-MM-DD). A closed day is written with opens/closes both "00:00". Google says omitting the dates means year-round. Overlapping blocks without dates are ambiguous.
OSM syntax is, by my conclusion and memory, more expressive (holidays such as `PH`, ranges past midnight like `22:00-02:00`, split days via comma lists, week numbers). I did not verify this from the spec. schema.org itself is simpler for ranges past midnight (it needs a `closes` earlier than `opens` or two blocks; not verified).
- https://schema.org/OpeningHoursSpecification
- https://developers.google.com/search/docs/appearance/structured-data/local-business
- https://developer.openactive.io/publishing-data/opening-hours
Not found: the OSM spec page itself was not fetched.

## 3. Small dependency-free JS libraries

No clear winner. Findings (npm search summaries):
- `opening_hours` (opening_hours.js): the full OSM evaluator, with LGPL-3.0-only since v3.4 (earlier BSD-2), 3 dependencies, latest shown 3.15.0. Holidays come from Nominatim country/state data; sunrise/sunset via suncalc. Bundle size not found. Not dependency-free, and the LGPL is a concern for bundling.
- `simple-opening-hours`: 0 deps, last release about 7 years ago. `lehrenfried-simple-opening-hours` fork 1.0.1, about 3 years old, 0 deps, `isOpenNow()`; no time zone option seen. `1-line-opening-hours`: last release about 6 years ago.
- `@blackorder/opening-hours-service`: has time zone support; deps and size not seen.
- `moment-opening-times`: zone support but depends on moment.
Conclusion (mine): a small own evaluator on top of `Intl.DateTimeFormat` is a realistic alternative. One project did exactly this and skipped Temporal because a polyfill adds roughly 15 KB.
- https://www.npmjs.com/package/opening_hours
- https://www.npmjs.com/package/simple-opening-hours
- https://www.npmjs.com/package/1-line-opening-hours
- https://github.com/counthouse/counthouse/pull/65
Not found: sizes and licences of the small packages. Settle with bundlephobia and each repo.

## 4. Website builders and custom code

Summary of search results (sources conflict, and plans and prices change; verify before relying):
- Wix: HTML embed runs in a sandboxed iframe; paid plan required (one source says Combo or higher). A script and its container div must be in the same embed.
- Squarespace: Code Block with JS/iframes needs a paid plan, Core or higher. Runs in the page.
- WordPress.com: scripts only on paid plans with hosting features. Free plans strip script and iframe.
- Webflow: Code Embed needs a paid Workspace or Site plan; 50,000-character limit. Runs in the page.
- Shopify: Custom Liquid section on every plan; watch `{{ }}`. Runs in the page.
Not found: official vendor docs for each (results were third-party blogs, so these are leads only).
- https://travelity.app/blog/embed-booking-widget-wordpress-wix-squarespace-webflow/
- https://lemforms.com/embed/shopify

## 5. Style isolation approach

Shadow DOM gives full CSS isolation in the same document, is lighter, and assistive tech reads the composed tree; it is no JS or security boundary. Inherited properties, CSS variables, and fonts still pass in, which allows theming. An iframe gives full isolation including origin, but has sizing and resize problems and a second document for screen readers. Under a strict host CSP, either may be blocked (iframe `frame-src`, script `script-src`); you do not control the host CSP. A common pattern: a Shadow DOM shell with an iframe only where a real boundary is needed. Plain scoped CSS (my conclusion) does not stop host styles leaking in.
Note: the Wix case (item 4) already puts the code in an iframe.
- https://hackernoon.com/shadow-dom-vs-iframes-which-one-actually-works
- https://chattering.ai/blog/widget-shadow-dom
Not found: size figures and measured CSP behaviour.

## 6. How existing widgets let owners edit hours without a server

Not found for serverless widgets. Search found only the WordPress plugin WP-Opening-Hours, which stores periods, holidays and irregular openings in WordPress and outputs schema.org JSON-LD. Likely patterns (my conclusion, unconfirmed): a hosted dashboard that stores config and serves JSON/script, or a static JSON file the owner edits. A follow-up search on that was not run.
- https://github.com/janizde/WP-Opening-Hours/blob/master/doc/schema-org.md

## 7. Public holidays in the browser

`date-holidays` (npm): code ISC; data CC BY-SA (versions differ: 3.26.5 lists CC-BY-3.0, 4.0.1 lists CC-BY-SA-4.0), attribution required. Holidays are computed at runtime from rules, including movable ones. Unpacked size 10 MB for all countries (3.26.5); a browser bundle would include all countries unless you subset. Version 4 uses Temporal in browsers, so Safari needs a polyfill. Per-country size was not found.
Easter alone can be computed with a short algorithm (memory: Meeus/Jones/Butcher, a few lines), so a hand-written table for one country is tiny (my conclusion).
- https://www.npmjs.com/package/date-holidays
Not found: per-country size, README on subsetting. Settle by checking the GitHub repo.

## Surprises
- `opening_hours` licence changed from BSD to LGPL-3.0 at v3.4.
- The date-holidays data licence is share-alike, which may matter for bundling.
- Safari's Temporal status was inconsistent between sources.
- Wix HTML embeds are iframes, so isolation there is automatic, but a footer script cannot reach the page.
