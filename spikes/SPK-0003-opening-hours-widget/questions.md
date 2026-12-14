# SPK-0003: questions and answers

## 1. Should holidays be dates the cafe owner lists by hand each year, or should the widget know a country's public holidays (including Easter-based ones) by itself?

An automatic calendar means bundling holiday rules, whose data licence is share-alike (research.md §7), and adds Easter logic. The plan goes with dates listed by hand.

- The owner lists closed or changed dates and date ranges by hand *(suggested)*
- The widget computes one country's public holidays, and the owner adds their own exceptions
- Both, with a choice of country

**Answer** (the suggestion, taken by globulus, 2026-12-14): The owner lists closed or changed dates and date ranges by hand

## 2. Who changes the hours, and is editing a small block of text (JSON) inside the pasted snippet acceptable for them?

A form is extra work but stays serverless. A hosted place contradicts 'without any server'. The plan goes with editing the text in the snippet.

- Yes: the owner or their web person edits the text in the snippet, guided by a README *(suggested)*
- No: they need a simple form that produces the snippet
- No: they need a hosted place to change hours without touching the site

**Answer** (the suggestion, taken by globulus, 2026-12-14): Yes: the owner or their web person edits the text in the snippet, guided by a README

## 3. For a visitor in another time zone, should the times shown be the cafe's local times?

This decides the wording and one more case to test. The plan goes with the cafe's local times only.

- The cafe's local times only (e.g. 'Opens at 08:00') *(suggested)*
- The cafe's local times, plus the visitor's own time when it differs

**Answer** (the suggestion, taken by globulus, 2026-12-14): The cafe's local times only (e.g. 'Opens at 08:00')

## 4. Which languages must the widget speak first?

Day names and times come from the browser. Only the few labels need translating. The plan builds English and Croatian to show the wording isn't fixed.

- English and Croatian *(suggested)*
- English only
- A list you give us

**Answer** (the suggestion, taken by globulus, 2026-12-14): English and Croatian
