# C-4: one pasted snippet, a page it doesn't control, no network

**Holds in jsdom**, `test/c4-embed.test.js`. Not checked in a real browser,
a site builder or under a strict Content Security Policy (see the end).

The snippet the tests use is the one in the README: an `<opening-hours>`
element with a `<script type="application/json">` child, and the widget as
an **inline** classic `<script>`. The host page runs it with
`runScripts: 'dangerously'`.

| Check | Result |
|---|---|
| Host styles `span { display: none }`, `.status { display: none; color: red }` | widget text shown: "Open" / "Closes at 20:00". `getComputedStyle` of the widget's `.status` and `.wrap` isn't `none`. |
| The host's selectors reach inside? | `document.querySelectorAll('span, .status')` finds only the host's own `<p class="status">`, none of the widget's elements. |
| The widget's own styles apply | the widget's `.status` has `font-weight` 700 (from its shadow `<style>`). |
| The host element with the same class keeps the host's style | host `<p class="status">` stays `display: none`. |
| No network | `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon` replaced with stubs that record and throw. After load, refresh and `visibilitychange`, none was called. |
| Two widgets, different hours | Zagreb: "Open · Closes at 20:00"; New York: "Closed · Opens on January 20 at 07:00", same instant, script pasted twice (harmless). |
| Script pasted before the element | the widget waits for `DOMContentLoaded`, then shows the hours. |
| Invalid hours JSON (cut off) | shows "Hours unavailable", exactly one `console.error` ("opening-hours: hours unavailable: …"), a host script after it still runs (`window.hostScriptRan === true`). |
| Valid JSON, invalid hours (`"8"`) with `lang="hr"` | "Radno vrijeme nije dostupno", one error, host script runs. |
| Size | widget 15,291 characters (15,293 bytes; an em dash in a comment) + sample hours 534 = **15,825 characters**, under the 50,000 limit. Unminified. |

Inherited font and colour pass into the widget by design (`:host { font:
inherit; color: inherit }`).

## What this does not show

- jsdom computes styles only in part; real layout (sizes, overflow, a host's
  `!important` rules on `opening-hours` itself) wasn't checked. A host rule
  aimed at the element itself (`opening-hours { display: none }`) would still
  hide it; that is the host's choice and not tested.
- No real browser, no site builder (Wix iframe, Squarespace, WordPress,
  Webflow, Shopify), no strict CSP. An inline script is blocked by a CSP
  without `'unsafe-inline'` or a hash; the plan lists this as faked.
- The demo page (`demo/index.html`) was loaded in jsdom from disk as a check
  that it works (all four widgets rendered, "host scripts still ran"); nobody
  opened it in a browser in this run.
