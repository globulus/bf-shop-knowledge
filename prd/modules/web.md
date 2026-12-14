# Web

## Purpose

The web shop (React), where customers browse the catalog, place orders and see
their orders.

## Main documents and records

| Name (EN) | Naziv (HR) | Notes |
|---|---|---|
| Product list | — | The products page (`/products`); searched as you type by name, SKU, category and description (FR-0004), also on a phone (FR-0005). |
| Order form | Obrazac narudžbe | Where the customer places an order; now with an optional delivery note (FR-0002). |
| Order list | Popis narudžbi | The customer's orders; shows a note icon on orders with a delivery note (FR-0002). |
| Brew calculator | — | A page of its own (`/brew`) that turns a brewing method and an amount into grams of coffee and water (FR-0007). |

## Processes

**Delivery note.** The order form has an optional delivery note of at most 280
characters, sent with the order to orders-service (FR-0001). The order list
shows a small note icon for orders that have a note, without the note's text
(DEC-0005). The note can't be edited after the order is placed (FR-0002).

**Product search.** The products page loads the whole active catalog (up to
2,000 products, DEC-0012) and narrows the list with every letter typed, with
no button to press (FR-0004). A product matches by its name, its SKU, its
category's name or its description (DEC-0010); case and accents don't matter
(DEC-0013), and name matches come first (DEC-0014). Each row shows the
product's description under its name, and a count line says what the search
found (DEC-0015), announced to screen readers once typing pauses (DEC-0019).
catalog-service lists products by name, then id, and the page drops
duplicates by id, so no product is listed twice (DEC-0020); when the
categories can't be loaded, a message says category names can't be searched
(DEC-0018). On a phone's screen the list fits without sideways
scrolling and the field doesn't make iOS zoom (FR-0005). The order form's
product list is not searched (DEC-0011). Research spike SPK-0004 built the
prototype this starts from.

**Brew calculator.** A page of its own at `/brew`, linked from the header
(DEC-0022), where a customer picks pour-over, French press or espresso and
types how many millilitres they want to drink, or for espresso how many
shots (DEC-0023), and is told the grams of coffee and the water to pour, or
for espresso the grams in the cup (FR-0007). The recipe is the spike's
default, pending the shop's confirmation: 1:16 pour-over, 1:14 French press,
2 g of water kept per gram of coffee, 18 g → 36 g per shot (DEC-0024, Q-0008).
It works in the browser alone, with no request to any service. Research
spike SPK-0005 built the prototype this starts from.

## Requirements

| ID | Title | Priority | Status |
|---|---|---|---|
| FR-0002 | Delivery note in the web shop | must | ready |
| FR-0004 | Search the product list in the web shop as you type | must | ready |
| FR-0005 | The web shop's product list and search on a phone | must | ready |
| NFR-0001 | Product search speed | must | ready |
| FR-0007 | Brew calculator in the web shop | should | ready |

## Open questions

- Q-0003 — Which product text tells what a product is for? (client, blocks
  nothing)
- Q-0004 — Does "work on a phone" mean the web shop, the app, or both?
  (client, blocks nothing)
- Q-0005 — How many products does the shop have, and how many in two years?
  (client, blocks nothing)
- Q-0006 — Are product descriptions filled in, and do customers type without
  accents? (client, blocks nothing)
- Q-0007 — For espresso, does the brew calculator take shots or millilitres?
  (client, blocks nothing)
- Q-0008 — Which brewing ratios and drink sizes does the shop stand behind?
  (client, blocks nothing)
- Q-0009 — Where in the web shop should the brew calculator sit? (client,
  blocks nothing)
