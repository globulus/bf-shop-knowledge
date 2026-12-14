# Research questions

Each question stands by itself.

1. For a small online the product with roughly 100 products and few orders, which
   "related products" approaches work: hand-picked links, same category,
   rules such as "accessories for this kind of product", or "bought
   together" from order history? From how much order history on does
   "bought together" beat hand-picked links?
2. What evidence is there, from published studies or A/B tests, of how much
   "related products" or "frequently bought together" blocks raise average
   order value or items per order? Does it differ between similar
   alternatives and complementary items?
3. Where on an online the product's pages do related-product blocks raise order
   size most: the product detail page, the cart or checkout page, or just
   after an item is added? Are there known downsides, such as more abandoned
   checkouts when suggestions appear on the cart?
4. What simple, explainable ways are there to compute "frequently bought
   together" from order-line data in a relational database (such as
   co-occurrence counts, lift, or association rules)? What thresholds keep
   the results sensible on small data?
5. How do small shops without an admin screen usually maintain hand-picked
   product-to-product links: a database table, tags or attributes on the
   product, or a spreadsheet import? What does each cost to keep up to date
   as products come and go?
6. What are the accessibility and usability good practices for a "related
   products" block with an "add to cart" button? For example, the heading,
   announcing to screen-reader users that an item was added, and how many
   items to show.
