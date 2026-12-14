# SPK-0002 research questions

1. In online shops that offer "buy again" or "reorder" from a customer's past
   orders, does the button usually place the order at once or fill the cart
   for review? What do well-known shops do, and what do usability studies say
   about each?
2. When a customer re-orders a past order in an online the product, how do established
   shops show the items that can no longer be bought (discontinued, out of
   stock, no longer priced)? Are they left out with a notice, shown disabled,
   or offered a substitute? What do UX guidelines (for example Baymard
   Institute) advise?
3. When a re-ordered item's price has changed since the original order, how do
   established online shops tell the customer? Do they show the old and new
   price, show only the new price, or show nothing? What do UX guidelines or
   consumer-protection rules in the EU say about it?
4. In a single-page web app, what are the common ways to hand a pre-filled
   cart from one page to another: router navigation state, URL query
   parameters, or client storage? How does each behave on page reload and on
   a shared link? For React Router 7 in particular, does navigation state
   survive a reload?
5. What accessibility guidance (WCAG 2.2, WAI-ARIA) applies to a notice that
   appears when a form opens pre-filled and some items were removed or
   changed? Should it be a live region, a focused alert, or static text, so
   that screen-reader users notice it?
