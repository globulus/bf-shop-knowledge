# C-1: purpose words on the seed's products

Seen in a unit test, not in a browser: `src/lib/productSearch.test.ts`,
test `finds the seed products for "%s"`. It runs the matcher the page uses
on a copy of the dev-env seed's 11 active products and 4 categories
(`dev-env` `seed/catalog.sql:4-24`). `npm test` passed it (54 of 54 tests,
2026-12-14). The inactive "Hand grinder (old model)" is not in the copy,
as catalog-service doesn't return it.

| Typed | Found, in the order shown | Matches by | Plan's "Should find" |
|---|---|---|---|
| `brewing` | French press 8 cup, Paper filters (100), Pour-over dripper | category "Brewing" | same three |
| `burr` | Electric grinder, Hand grinder | description | same |
| `timer` | Coffee scale | description | same |
| `ethiopia` | Filter beans 250g | description | same |
| `dripper` | Pour-over dripper, Paper filters (100) | name, then description | same, same order |
| `grinder` | Electric grinder, Hand grinder | name | same |
| `pour dripper` | Pour-over dripper, Paper filters (100) | every word must match | — |
| `ESPRESSO`, `éspresso` | Espresso beans 1kg | case and accents folded (C-5) | same |
| `%`, `_` | nothing | literal characters (C-4) | nothing |

Within a tier, names sort alphabetically, so `brewing` lists the three
category matches as French press, Paper filters, Pour-over dripper.

The same words are E2E tests against the running seeded stack
(`e2e/products.spec.ts`, `typing "<word>" finds what it is for`). They were
**not run** in this build: see the report.
