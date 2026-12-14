# C-7: The notices are reachable for assistive technology

**Holds for the markup** (unit tests). Nobody listened with a screen reader.

Both pages render one `<div role="status">` at all times; it gets the class
`notice` only when it has text, so it is invisible while empty.

- Order list: "has the status region in the page, empty, before the check, and says it is checking":
  before the click `getByRole('status')` is empty; during the check it reads
  "Checking order #8…" and the row's "Order again" is disabled; then the same
  element holds "Nothing of order #8…".
- Order form: "has the status region in the page, empty, until the check has finished":
  with the order request held back, the region is in the page and empty while
  the product list is already shown; after the answer, the same element holds
  "Decaf beans 1kg: €18.90 → €19.90".
- The texts of C-1, C-2 and C-3 are all read through `getByRole('status')` in
  their tests.

Not checked: whether VoiceOver/NVDA announce it; a list (`<ul>`) inside a live
region may be read differently by different readers.
