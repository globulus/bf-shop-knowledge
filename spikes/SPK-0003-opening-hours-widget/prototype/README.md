# Opening hours widget (prototype)

Shows on your web page whether the cafe is open right now, and when that
changes next ("Closes at 20:00", "Opens Tuesday at 08:00"). It runs entirely
in the visitor's browser: no server, no account, no network request.

> **Prototype.** It trusts the visitor's device clock: if their clock is
> wrong, the widget is wrong too. Public holidays are not known to it; you
> list each one yourself (see "Exceptions" below).

## 1. Paste the snippet

Where your site builder lets you add "custom HTML" or an "embed code", paste
this, with your own hours in the middle part:

```html
<opening-hours lang="en">
  <script type="application/json">
  {
    "timeZone": "Europe/Zagreb",
    "weekly": {
      "mon": [],
      "tue": [["08:00", "12:00"], ["14:00", "20:00"]],
      "wed": [["08:00", "20:00"]],
      "thu": [["08:00", "20:00"]],
      "fri": [["08:00", "12:00"], ["18:00", "02:00"]],
      "sat": [["09:00", "14:00"]],
      "sun": [["09:00", "13:00"]]
    },
    "exceptions": [
      { "date": "2026-12-25", "hours": [] },
      { "date": "2026-12-24", "hours": [["08:00", "14:00"]] },
      { "from": "2026-08-01", "to": "2026-08-21", "hours": [] }
    ]
  }
  </script>
</opening-hours>
<script>
  /* paste the whole content of src/opening-hours.js here */
</script>
```

You can put the widget on a page more than once (for example in the header
and the footer). The script may be pasted more than once too; that is harmless.

## 2. Write your hours

- **`timeZone`**: where the cafe is, as a name like `Europe/Zagreb`,
  `Europe/London` or `America/New_York`. Times are always the cafe's local
  times, also for a visitor in another country. Summer time is handled for you.
- **`weekly`**: one line per day, `mon` `tue` `wed` `thu` `fri` `sat` `sun`.
  - Each opening is `["from", "to"]`, in 24-hour time with two digits:
    `"08:00"`, not `"8:00"`.
  - A lunch break: two openings, `[["08:00", "12:00"], ["14:00", "20:00"]]`.
  - Open past midnight: write the closing time as it is, `["18:00", "02:00"]`.
    The opening belongs to the day it starts (here: Friday night until
    02:00 Saturday).
  - Closed all day: `[]`, or leave the day out.
- **`exceptions`**: days that differ from the usual week. An exception
  replaces that day's usual hours.
  - Closed on one date: `{ "date": "2026-12-25", "hours": [] }`
  - Other hours on one date: `{ "date": "2026-12-24", "hours": [["08:00", "14:00"]] }`
  - Closed for a period (both dates included):
    `{ "from": "2026-08-01", "to": "2026-08-21", "hours": [] }`
  - A single date wins over a period that contains it.

Mind the commas and quotes: if anything in the hours is not right, the
widget shows **"Hours unavailable"** instead of guessing, and the browser's
console says what it didn't understand.

## 3. Language and time format

- `lang="en"` (English) or `lang="hr"` (Croatian) on the element. Without
  it, the widget uses the page's language, and English if that is neither.
- `hour-cycle="h12"` shows "8:00 PM" instead of "20:00".

## Look

The widget takes the font and text colour of the place you put it. Your
site's other styles don't reach inside it, and its styles don't leak out.
