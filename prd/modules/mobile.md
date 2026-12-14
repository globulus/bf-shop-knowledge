# Mobile

## Purpose

The app for Android and iOS (Flutter), where customers browse the catalog,
place orders and see their orders in My orders.

## Main documents and records

| Name (EN) | Naziv (HR) | Notes |
|---|---|---|
| Products tab | — | The app's product list; searched as you type with the web shop's rules (FR-0006). |
| Order screen | Zaslon narudžbe | Where the customer places an order; now with an optional delivery note (FR-0003). |
| My orders | Moje narudžbe | The customer's orders; shows an order's delivery note (FR-0003). |

## Processes

**Delivery note.** The order screen has an optional delivery note of at most
280 characters, sent with the order to orders-service (FR-0001). My orders
shows the note's full text on the order that has one (DEC-0006). The note can't
be edited after the order is placed (FR-0003).

**Product search.** The Products tab gets a search field that narrows the list
with every letter typed, with the same matching and ranking as the web shop
(FR-0006, DEC-0011). It loads the whole active catalog (up to 2,000 products,
DEC-0012) instead of the first 50, and a newer load always wins over an older
one. Planned after the web shop's search (FR-0004).

## Requirements

| ID | Title | Priority | Status |
|---|---|---|---|
| FR-0003 | Delivery note in the mobile app | must | ready |
| FR-0006 | Search the products in the mobile app as you type | should | ready |
| NFR-0001 | Product search speed | must | ready |

## Open questions

- Q-0003, Q-0005, Q-0006 (see the web module; client, block nothing).
- Q-0004 — Does "work on a phone" mean the web shop, the app, or both?
  (client, blocks nothing)
