# SPK-0002 research report

Effort: poc. One round of web search per topic, no pages opened. All facts below come from search-result summaries, not from reading the sources in full. Most pages carry no date or version in what I saw. Questions 1–3 are thinly supported; the planner should not treat them as settled.

## 1. Does "buy again" place the order at once or fill the cart for review?

Answer: I found no source that settles this with usability data. The sources I found describe filling the cart (or a review screen) as the safer pattern, and none shows a one-click order placed straight from past orders. I did not check what Amazon, Walmart or other well-known shops do. I did not find a usability study that compares the two approaches.

Rests on:
- [Baymard, past purchases on the homepage](https://baymard.com/blog/grocery-food-delivery-orders): the research is about where to put the "buy again" entry point and how to label it ("Buy it again" and "Order again" tested well). It says nothing about order versus cart. Not dated in the result.
- [WPMake, WooCommerce reorder guide](https://www.wpmake.net/2026/09/05/woocommerce-reorder-button-buy-again/) (the URL carries the date September 2026): a third-party practitioner guide that recommends a review screen before reorder. It is a lead, not a study.

Not found: any Baymard or Nielsen Norman Group finding on order versus cart for reorder. Baymard's paid Premium research may cover it. Checking that, or opening the individual shops' reorder flows by hand, would settle it.

## 2. How are items that can no longer be bought shown on reorder?

Answer: The only guidance found says to list each affected item with a reason and an alternative (backorder, notify-me, substitute). The shop default of "N items could not be added" without naming them is criticised. This rests on a practitioner guide, not on established shops or a UX study.

Rests on:
- [WPMake guide](https://www.wpmake.net/2026/09/05/woocommerce-reorder-button-buy-again/) (2026): says the WooCommerce default notice does not say which items or why, and recommends a per-item review screen.
- GitHub projects ([example](https://github.com/DeepakMIttal2010/mittal-collections/pull/192)) check live stock at reorder time and report what could not be added, with a reason. These are hobby projects and show only that the pattern is common. They are not evidence of what established shops do.
- [Baymard on grocery substitutions](https://baymard.com/blog/grocery-substitutions): in grocery shops, substitution preferences matter only for items at risk of being unavailable, and approval can be handled after checkout. This is grocery-specific.
- Baymard says a bare "out of stock" text is a dead end, and that 68% of sites do not allow ordering an item that is temporarily out of stock with a longer delivery time. This comes from a search-result summary of Baymard, not from the page itself. The 30%-of-shoppers-leave figure comes from a third-party summary ([akohub](https://akohub.com/blogs/recover-demand-out-of-stock-shopify)); treat it as unconfirmed.

Not found: what specific established shops do (left out with a notice, shown disabled, or substituted), and any Baymard guidance on reorder specifically.

## 3. How do shops tell the customer that a re-ordered item's price changed?

Answer: I found no evidence on what shops do, and no UX guideline on old versus new price in a reorder. On the EU side, no rule I found requires showing the old price. The relevant rules are that the customer must know the total price before being bound, and that price-reduction announcements need the 30-day lowest prior price.

Rests on:
- [Your Europe, unfair pricing](https://europa.eu/youreurope/citizens/consumers/unfair-treatment/unfair-pricing/index_en.htm) and the [Commission notice on the Price Indication Directive changes, 17 Dec 2021](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A52021XC1229%2805%29): the Unfair Commercial Practices Directive requires the total price to be given before the consumer is bound. The Price Indication Directive Art. 6a (added by the Omnibus Directive) applies to announced price reductions, which need the lowest price of the previous 30 days.
- A [secondary summary](https://checkedsource.com/en/guides/price-indication-omnibus/) says consumers must be told if an algorithm changes the price. It concerns personalised pricing, not a plain price list change.
- My conclusion, not a source: a plain price increase on a reorder is not an announced reduction, so Art. 6a likely does not apply. Showing the new price clearly before the order is placed satisfies the total-price rule. Showing the old price next to the new one is a UX choice, not a legal one. A lawyer should confirm this.

Not found: shop behaviour and UX guidance on price-change display.

## 4. Handing a pre-filled cart from one page to another in a single-page app

Answer: For React Router 7, navigation state (`location.state`) survives a reload with a browser router, because it lives in `window.history.state`. It does not survive opening the URL in a new tab or following a shared link, and a memory router loses it on reload. URL query parameters survive both reload and sharing but are visible and size-limited. Client storage survives reload and is not shared by link. Treat route state as a convenience only.

Rests on:
- [react-router issue #10713](https://github.com/remix-run/react-router/issues/10713): a reporter sees `location.state` still present after a refresh. I did not check the thread for a maintainer's reply or the issue's date.
- [DhiWise guide](https://www.dhiwise.com/blog/design-converter/react-router-location-state-guide-manage-navigation-better): says the state persists because it is stored in the browser history.
- Other pages ([GeekChamp](https://geekchamp.com/usehistory-how-to-use-this-react-router-hook/), [Tutorialpedia](https://www.tutorialpedia.org/blog/how-do-i-clear-location-state-in-react-router-on-page-reload/)) claim it is lost on reload. They conflict with the above. Most of these pages use v5 or v6; none is specific to React Router 7.
- The statements about shared links, new tabs and memory routers, and the behaviour of query parameters and storage, are my conclusion from how browsers work; the search found no source for them.

Not found: confirmation in the React Router 7 docs. Settle it with a short test in a React Router 7 app (navigate with state, reload, open in a new tab), or read the `navigate` docs for the `state` option.

## 5. Accessibility of a notice shown when a form opens pre-filled with items removed or changed

Answer: WCAG 4.1.3 Status Messages (Level AA, from WCAG 2.1, unchanged in 2.2) requires a status message to be announced without taking focus. The usual advice is `role="status"` (polite) for non-urgent information and `role="alert"` for urgent errors. A notice already present when the page loads is the weak spot for live regions, so static text near the top of the content, optionally with focus moved to it, is the safer route. That last point is my conclusion; the sources only warn about the live-region side.

Rests on:
- [thewcag.com 4.1.3](https://thewcag.com/criteria/4.1.3), [accessibility.build 4.1.3](https://accessibility.build/wcag/4-1-3): level AA, role/property-based announcement without focus.
- [bfsg-experte.de](https://www.bfsg-experte.de/en/blog/accessible-error-status-messages/): a live region should already exist, empty, in the DOM, and only its text changes; a region injected together with its content is usually not announced. For errors, use `role="alert"` or move focus to a summary, not both. Messages present on load (such as a server-rendered flash message) may be announced twice or too aggressively with `role="alert"`.
- One source ([drevenai](https://drevenai.com/wcag/4-1-3-status-messages)) says 4.1.3 was added in WCAG 2.2; the others say 2.1, which I take as correct.

Not found: guidance specific to a notice shown at form open. I did not open the W3C understanding document or the ARIA Authoring Practices. A screen-reader test (VoiceOver, NVDA) of the chosen pattern would settle it.

## Surprises

- Baymard's public articles cover reorder placement and out-of-stock handling in general, but not what to do with unavailable or repriced items in a reorder. Questions 1–3 may need Baymard Premium or hands-on checks of real shops.
- Search results mixed up whether route state survives a reload. Do not rely on any one blog post; test it.
- The price question has a legal side only when a price reduction is announced or an algorithm sets the price. A plain price change is a UX and total-price question.
