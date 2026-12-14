# SPK-0004: questions and answers

## 1. When customers search 'by what the product is for', which product text should their words be matched against?

The plan matches the product's description and its category name. If customers use words that are in no product text, staff would have to keep tags or synonyms, which is new data and a different design.

- The product's description and its category (e.g. 'brewing', 'for espresso') *(suggested)*
- Keywords or tags that staff add to each product
- Words customers use that are in no product text (synonyms)

**Answer** (the suggestion, taken by globulus, 2026-12-14): The product's description and its category (e.g. 'brewing', 'for espresso')

## 2. Does 'it has to work on a phone' mean the web shop opened in a phone's browser, the mobile app, or both?

The spike builds and shows the web shop in a phone-sized browser. The mobile app has no search field at all today, so adding search there is separate work.

- Both the web shop on a phone and the mobile app *(suggested)*
- Only the web shop in a phone's browser
- Only the mobile app

**Answer** (the suggestion, taken by globulus, 2026-12-14): Both the web shop on a phone and the mobile app

## 3. About how many products are in the shop now, and how many do you expect in a year or two?

The prototype loads the whole catalog into the page and searches it there, capped at 2,000 products. Above about that size, the search has to move to the server, which is a bigger change.

- Under 1,000 *(suggested)*
- 1,000 to 10,000
- More than 10,000

**Answer** (the suggestion, taken by globulus, 2026-12-14): Under 1,000

## 4. Are product names and descriptions filled in on the live shop, and in which language? Do customers type without accents (e.g. 'cevapi' for 'ćevapi')?

Matching on purpose only works if the descriptions say what the product is for. The plan ignores case and accents, including đ to d, so a search typed without accents still finds the product.

- Descriptions are filled in, mixed Croatian and English; ignore accents *(suggested)*
- Descriptions are mostly empty
- English only

**Answer** (the suggestion, taken by globulus, 2026-12-14): Descriptions are filled in, mixed Croatian and English; ignore accents
