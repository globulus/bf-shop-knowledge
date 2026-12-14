---
verdict: partly
---

# SPK-0001 report: Related products

Spike: tied to the product, repo `web`, effort `sketch`. Written by
RUN-20261214T111448Z-spike-planner. Built on `plan.md`, `build.md`,
`files.md`, `prototype.patch`, `questions.md` and the run outcomes in the task.
There is no `tests.md` and no `review.md`. At effort `sketch` no other agent
tried the claims. Everything below that "holds" holds on the **builder's
word and the tests it wrote**. Nobody else has re-run or judged it.

## Answer

Question (`plan.md`): can the web shop show a short, sensible list of products
that go with the ones being ordered, which the customer adds in one click,
without a new endpoint or a migration? **Partly.** The mechanics work in the
builder's tests. The block on the order form lists hand-picked complements,
drops inactive and unpriced products, and adds one with one click. It needs
no endpoint and no migration. The riskiest part is still open: whether the
lists are *sensible* (C-1). Nobody has judged them yet. Before deciding to build it, have a person mark the
builder's lists. The build itself would be small: a link table and one
endpoint in catalog-service, and a block in the order form.

## What was shown

| Claim | Result | What shows it |
|---|---|---|
| **C-1.** Hand-picked links give sensible lists; same category doesn't. | **Not checked** | The builder wrote the link map for all 12 seeded products (`prototype.patch`, `src/lib/related-links.json`). It ran `scripts/related-lists.mjs --seed` on dev-env's `seed/catalog.sql`. The script prints the hand-picked and same-category lists side by side. The output went to `evidence/lists.md` in the builder's run folder. It is **not** in this spike folder. Its "sensible?" columns are empty: no person has marked them. The builder's own read (`build.md:30-42`) is that all 10 orderable products get complements. It calls 7 clearly sensible, 3 (decaf) generic, and 8 (milk jug) and 9 (tamper) weak. That read is not the judgement the claim asks for. |
| **C-2.** Only orderable products are shown. | **Holds in unit tests (builder only)** | `src/lib/related.test.ts` (`prototype.patch:90-139`). The dripper's links to the unpriced paper filters (12) and the inactive old grinder (11) are dropped. This holds with a hand-made map and with the real map over the seed's orderable set 1–10. The builder reports `npm test` 29/29. |
| **C-3.** One click adds a related product to the order. | **Holds in a component test only (builder only)**; **not checked by hand** | `OrderFormPage.test.tsx`, "adds a related product to the order in one click" (`prototype.patch:199-214`). It checks that the quantity shows 1, the total changes, the status says "Added …" and the block disappears. The test uses a mocked link map. No stack was running, so there is no check by hand on the dev stack and no screenshot. |
| **C-4.** The existing order form is untouched. | **Partly (builder only)** | The existing unit tests pass unedited (builder: 29/29). The diff to `OrderFormPage.tsx` only adds lines (`prototype.patch:218-268`). "shows no related block with an empty cart" covers the empty cart. **`e2e/orders.spec.ts` was not run**: it needs the stack. |

The link map, read with the seed's names (`code-main seed/catalog.sql:11-24`):

| Product | Hand-picked links | Shown (orderable only) | Same category |
|---|---|---|---|
| 1 Espresso beans 1kg | Tamper, Milk jug, Electric grinder | all 3 | Filter beans, Decaf beans |
| 2 Filter beans 250g | Pour-over dripper, Coffee scale, Hand grinder | all 3 | Espresso beans, Decaf beans |
| 3 Decaf beans 500g | French press, Hand grinder | both | Espresso beans, Filter beans |
| 4 Hand grinder | Filter beans, Espresso beans, Pour-over dripper | all 3 | Electric grinder, old hand grinder (inactive) |
| 5 Electric grinder | Espresso beans, Tamper, Coffee scale | all 3 | Hand grinder, old hand grinder (inactive) |
| 6 Pour-over dripper | Paper filters (no price), Filter beans, old hand grinder (inactive) | Filter beans only | French press, Paper filters (no price) |
| 7 French press 8 cup | Filter beans, Hand grinder, Coffee scale | all 3 | Pour-over dripper, Paper filters (no price) |
| 8 Milk jug | Espresso beans, Tamper | both | Tamper, Coffee scale |
| 9 Tamper 58mm | Espresso beans, Milk jug, Electric grinder | all 3 | Milk jug, Coffee scale |
| 10 Coffee scale | Pour-over dripper, Filter beans, Paper filters (no price) | first 2 | Milk jug, Tamper |

Products 11 (inactive) and 12 (no price) also have links, but they can't be
in a cart. This table is my reading of the patch against the seed, not the
script's output and not a judgement. Two things show without a judgement.
Same category gives substitutes for beans, grinders and brewers (1–7).
And the dripper's best complement, the paper filters, can't be offered,
because the seed gives it no price.

## What was not

- **Nobody judged C-1.** This was the riskiest claim and the reason for the spike.
- **No check by hand, no screenshot, no e2e run.** No dev stack ran in any of
  the seven build runs (`questions.md` Q4–Q9). Six runs were blocked on
  reaching the seeded catalog before the last one read `seed/catalog.sql`.
- **No independent check.** At `sketch` no tester or reviewer ran. The test
  counts and the passing lint and build are the builder's report.
- **`evidence/lists.md` is not in the spike folder.** The builder wrote it to
  its run folder (`build.md:85-86`), so this folder has no evidence.
- **Faked** (`plan.md` "What is faked"): the links are a static JSON file in
  `web`, kept by nobody. The catalog is the 12-product demo seed. The text is
  hard-coded English.
- **Left out:** a product page and a cart shared across pages, mobile, links
  from order history (O-4), category rules (O-3), and an error or slow state.
  Nothing measures whether orders grow (fit.md A-3). The spike couldn't show
  it.
- **Not looked at:** how the block looks with many products in the cart (it
  stops at 4), what screen readers announce beyond the `role="status"` text,
  and the block in the product's real styles (it uses inline styles).

## What it would take

To build it for real (option O-1 of `plan.md`, as Q3's answer, "under ~100
products; staff keep the links by hand", suggests):

- **catalog-service:** a migration with a link table (`product_id`,
  `related_product_id`, `position`), and an endpoint that returns a product's
  related products, active and priced only. This changes the API contract
  (`openapi/catalog.json`), and the web's generated types ship with it
  (`prd/overview.md:26`).
- **Staff:** they keep the links by hand in the database, as they do with the
  catalog today (`prd/overview.md:20`). There is no screen for it.
- **web:** the "Goes well with" block on the order form, with its text through
  the localization mechanism the project still has to choose
  (`repos/web/constitution.md:107-110`), and the page's own styles.

What can be taken over (`files.md`): `relatedFor()` in `src/lib/related.ts`
(merge, de-duplicate, filter, cap at 4) and its C-2 tests, once it reads
links from the endpoint and not from the JSON file. The block in
`OrderFormPage.tsx` and its two tests also carry over, after localizing the
text, dropping the inline styles and moving the state hook up. The link
file and the comparison script are throwaway.

Risks that are left:

- **The lists may not be sensible.** C-1 is open. In this catalog, the milk
  jug and the tamper have no espresso machine to go with.
- **Links rot.** A link to a product that becomes inactive or loses its price
  silently takes a slot. The dripper keeps 1 of its 3. Nobody gets told.
- **It doesn't scale past what staff keep by hand.** For a larger catalog,
  category rules (O-3) or order history (O-4) would be needed.
- **Larger orders are unproven.** Nothing measures it.

## What to decide

- **Judge C-1 before deciding to build.** Suggestion: someone who knows the
  shop's goods marks the two "sensible?" columns of the builder's
  `evidence/lists.md`. Move the file into this spike's `evidence/` first. Go
  ahead only if at least 8 of the 10 hand-picked lists are sensible.
- **Who keeps the links, and how.** Q3's answer says staff, by hand, in the
  database. Suggestion: accept that for now. Ask for a staff screen only if
  the catalog grows past ~100 products.
- **How the shop's UI text is localized.** This is already open
  (`repos/web/constitution.md:107-110`, onboarding F-01). The block adds new
  text, so this has to be decided before it ships. Suggestion: decide it
  once for the whole web, not for this block.
- **Product pages.** Q1's answer chose the order form. The note's "on each
  product" (`notes/note-1.md:1`) would need a product page and a shared cart.
  Suggestion: leave it out until there is a product page for other reasons.
