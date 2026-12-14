# Research questions

Each question stands alone and can be answered from the open web.

1. Can current browsers convert the device's current time into the local
   time of a named IANA time zone (for example `Europe/Zagreb`), including
   daylight saving transitions, using only built-in APIs such as `Intl`?
   Which browser versions support this fully, and what are the known gaps?
   Is the `Temporal` API usable in browsers yet for this?

2. Is there an established, machine-readable format for business opening
   hours with holiday exceptions, such as the OpenStreetMap `opening_hours`
   syntax or schema.org `OpeningHoursSpecification`? Which handles ranges
   past midnight, split days and dated exceptions best?

3. Are there small, maintained, dependency-free JavaScript libraries that
   evaluate opening hours ("is it open now", "when does it next open or
   close")? What is their size, licence, and do they evaluate in a given
   time zone rather than the device's?

4. Which popular hosted website builders (such as Wix, Squarespace,
   WordPress.com, Shopify, Webflow) let users paste custom HTML with a
   `<script>` tag or a custom element, on which plans, and do they run it
   in an iframe or directly in the page?

5. What is the most robust way to build a third-party embeddable widget
   that keeps its styles isolated from the host page: a Web Component with
   Shadow DOM, an iframe, or plain scoped CSS? What are the trade-offs in
   size, accessibility and Content Security Policy compatibility?

6. How do existing embeddable "open now" or opening-hours widgets let
   non-technical owners enter and update their hours and holiday
   exceptions without running a server?

7. How can a public-holiday calendar for a given country (including
   movable holidays such as Easter) be computed or bundled entirely in the
   browser, and how large is such data per country?
