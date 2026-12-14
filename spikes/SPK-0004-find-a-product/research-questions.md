# SPK-0004 research questions

Questions for the open web. Each stands on its own.

1. In PostgreSQL, for search as you type over a few thousand rows of short
   names and longer descriptions (up to 2000 characters), how do
   `ILIKE '%term%'`, `ILIKE` with a `pg_trgm` GIN index, and full-text search
   (`tsvector` with prefix matching) compare in latency and in result
   relevance? From what table size does a plain `ILIKE` without an index
   become noticeably slow?

2. When a Spring Boot service runs its tests on H2 in PostgreSQL
   compatibility mode, how do teams test queries that need PostgreSQL-only
   features (`pg_trgm`, `unaccent`, `tsvector`)? Does H2 support any of them,
   or is Testcontainers the usual answer? What does it cost in build time?

3. How do you make PostgreSQL text matching insensitive to both case and
   accents (so that "kava" finds "káva" and "č" matches "c")? Compare the
   `unaccent` extension, nondeterministic ICU collations, and a normalised
   search column. Which of these work with `LIKE` and with an index?

4. In JPQL with Hibernate 6, what is the correct way to escape `%`, `_` and
   the escape character in a user-typed search term used in
   `like concat('%', :q, '%')`?

5. For search as you type that calls a server, what debounce delay and
   minimum input length do current UX guidelines and widely used sites
   recommend, on desktop and on slow mobile networks? How should the result
   list be announced to screen readers (for example `aria-live`) without
   announcing every keystroke?

6. In Flutter (Material 3), what is the recommended pattern for a search
   field that filters a server-backed list as the user types: `SearchBar` /
   `SearchAnchor` or a plain `TextField`? How do you debounce input and drop
   or cancel stale in-flight requests when the HTTP client is Dio?

7. What are common responsive patterns for showing a product table (name,
   code, category, price) on a narrow phone screen in plain CSS without a UI
   library: stacked cards, hidden columns, or horizontal scroll? What do
   accessibility guidelines say about each?
