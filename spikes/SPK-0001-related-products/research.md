# Research report SPK-0001 (sketch depth)

Searched 2026-12-14. Four searches only. Q1 and Q5 were not searched; their answers are my own conclusions.

## 1. Which "related products" approaches fit ~100 products and few orders? From how much history does "bought together" win?

Hand-picked links, plus same-category and simple rules ("accessories for this type"), fit a catalogue this size. "Bought together" needs enough orders for pairs to repeat. I found no source that gives an order-count threshold. This is my conclusion, not a sourced fact: with few orders, most pairs have a count of 1 or 2, which is noise. A sensible approach is hand-picked links first, with "bought together" only as a fallback or supplement once pairs repeat.
Not found: a published break-even point. An A/B test or an offline check against the shop's own data would settle it.

## 2. Evidence on how much these blocks raise AOV or items per order; alternatives vs complements

Most figures come from vendors or are confounded by self-selection. Examples: visits with a recommendation click had 10.3% higher AOV (Salesforce, as quoted in a roundup); a vendor blog claims 10–30%. A 2025 paper cites a report of +32.8% order value and +5.7% items per order. Complements are the ones credited with raising order value. Substitutes suit comparison while browsing. I found no controlled study that compares the two.
- https://helloretail.com/en/blog/2026-06-01-product-recommendation-statistics/ (vendor, 2026-06)
- https://www.researchgate.net/publication/388583959_In_diversity_lies_opportunity_complementary_product_recommendations_message_framing_and_cross-selling (2025 paper)
- https://arxiv.org/pdf/1707.08113 (complements, not substitutes, after a purchase)

Not found: a causal figure for a shop this small. Only an A/B test on its own traffic would give one, and low traffic makes that hard.

## 3. Where do they raise order size most? Downsides?

Baymard's usability research says the product page should show both alternatives and supplementary items. It says cross-sells in the cart can distract from starting checkout. Cart cross-sells work only if they are clearly relevant, with compatible accessories seen as most relevant. Alternatives in the cart are risky. Supplementary items can sit below the cart contents. Unrelated suggestions in the cart reduce trust. An Allegro paper reports that in-cart recommendations lifted GMV, while a pre-cart pop-up was neutral. I found no figure for abandonment.
- https://baymard.com/research-articles/product-recommendations-cart (about 6 years old by the search tool's age figure)
- https://baymard.com/blog/product-page-suggestions (older still; newer guidelines are paywalled)
- https://arxiv.org/pdf/2609.05063

My conclusion: product page plus a short, relevant block below the cart contents. Nothing in the cart's checkout step, and no pop-up.

## 4. Simple, explainable ways to compute "frequently bought together" in SQL; thresholds for small data

Self-join the order-lines table on order id (with `a.product_id < b.product_id`) to count orders containing both products. Join back to single-product counts. Then:
- support = pair orders / all orders
- confidence(A→B) = pair orders / orders with A
- lift = confidence / support(B); above 1 means they sell together more than chance would explain

Threshold advice found: minimum support commonly 1–10%, with 5–10% suggested for small datasets; lift above 1.5 as a filter. Without a minimum support, rare combinations produce unreliable rules; without a minimum lift, popular items dominate. This advice comes from tutorials and blog posts (leads, not standards). The results also had no SQL; the self-join is my own conclusion. A percentage support threshold is probably too strict at few orders. A minimum absolute pair count (for example at least 3 orders) is my suggestion, not sourced.
- https://metricgate.com/docs/association-rule-confidence-lift/
- https://rilov.github.io/handbook/topics/Association%20Rules%20and%20Apriori%20-%20A%20Friendly%20Guide/

## 5. How do small shops without an admin screen maintain hand-picked links?

Not researched. My unconfirmed conclusion: a link table (product_id, related_product_id, sort order) is the cleanest because deleting a product can cascade. Tags or attributes are cheaper to set but make "related" implicit and coarse. A spreadsheet import is easy to edit but needs a re-import step and can leave links pointing to removed products. Settle by reading how common shop platforms store related products.

## 6. Accessibility and usability good practices

WCAG 4.1.3 (AA) requires that status messages like "Item added to cart" reach assistive technology without moving focus. Use a persistent `role="status"` / `aria-live="polite"` region that exists, empty, before the message is set. Clear it between adds so adding the same product twice is still announced. Do not use `alert()`. Give the block a real heading. The carousel point (keep the live region outside the slides) is unconfirmed. The number of items to show was not found; Baymard says to adjust the count to relevance, so show few, only relevant ones.
- https://dockaccess.org/documentation/wcag-success-criteria/wcag413/
- https://digitalaccessible.com/wcag-4-1-3/
- https://baymard.com/research-articles/product-recommendations-cart

## Surprises

- Much of the headline AOV evidence is vendor marketing; treat the numbers as upper bounds.
- Baymard says supplementary suggestions don't work well without alternatives alongside; this conflicts with a "complements only" design on the product page.
- Baymard's articles are old; I could not check whether the newer paywalled guidelines changed.
