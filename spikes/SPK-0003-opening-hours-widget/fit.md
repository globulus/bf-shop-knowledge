# SPK-0003: Opening hours widget — fit

A greenfield spike. This file draws on `notes/note-1.md` alone. It reads
none of the product's requirements, decisions or code.

## What is asked

The note (`notes/note-1.md:1`) asks for "a small widget a cafe could put on
any web page". The widget:

- shows whether the cafe is open right now;
- shows when it next opens or closes;
- works from a list of weekly opening hours, plus exceptions for holidays;
- "should work without any server".

**The question the spike answers:** can one self-contained client-side
widget, dropped into any web page, correctly tell a visitor whether the cafe
is open now and when that changes next, from weekly hours plus holiday
exceptions, with no server behind it?

## Who it is for

- **The cafe owner or whoever runs its website.** They paste the widget into
  a page and keep the hours up to date. The note says "any web page", so we
  assume (not stated in the note) they may use a hosted site builder where
  they can only paste a snippet, not run a build.
- **The cafe's visitors.** They read the widget to decide whether to go now.
  They may be in another time zone than the cafe, for example planning a
  trip (assumed).

## What has to be true

Riskiest first. Each item is an assumption, not something the note states,
unless marked.

1. **"Now" is the cafe's time, not the visitor's.** With no server, the only
   clock is the visitor's device. The widget has to turn that into the
   cafe's local time from a named time zone (such as `Europe/Zagreb`), and
   get daylight saving changes right. If the browser can't do this
   reliably without a bundled time zone database, the widget gets either
   heavy or wrong.
2. **The visitor's clock is roughly right.** No server means no trusted
   time. A device clock that is wrong by hours gives a wrong answer, and
   the widget can't tell.
3. **The hours format covers real cafes.** It must hold: closed days;
   several ranges in one day (a lunch break); ranges that cross midnight
   (open until 02:00); and exceptions that close a whole date or give it
   other hours. Holiday rules the note doesn't spell out (fixed dates each
   year, Easter-based dates, date ranges such as a summer break) decide
   whether exceptions are a list of dates or need rules.
4. **"Next opens or closes" can always be found.** The widget has to look
   ahead across days, midnight and exceptions to find the next change. It
   needs a limit and a sensible message when nothing is found within it
   (for example, closed for a long break).
5. **It embeds into "any web page".** One snippet has to work on pages the
   cafe doesn't control: a site builder, a CMS, plain HTML. That needs the
   page's styles not to break the widget and the widget not to break the
   page. It also needs hosts to allow the script at all: some site builders
   and strict Content Security Policies block or sandbox third-party scripts.
6. **"Without any server" still allows static files.** We assume a script
   file and hours data served as plain static files (or inlined in the
   snippet) count as "no server". If even a static host is out, everything
   has to fit inside the pasted snippet.
7. **The owner can edit the hours without a developer.** If the hours sit
   in the snippet or a data file, the format has to be one a non-developer
   can change without breaking it, or there has to be a simple way to
   produce it.
8. **The display stays current.** A page left open has to flip from open to
   closed at the right minute, and after the device sleeps.
9. **Language and format match the cafe.** Day names, 24- or 12-hour time
   and the "open"/"closed" wording depend on the cafe's language. Assumed
   to be configurable, not fixed to one language.
10. **It is usable by everyone.** A screen reader has to read the status as
    text, not only as a colour.
