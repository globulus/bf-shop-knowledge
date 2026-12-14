# SPK-0004 research report

Run RUN-20261214T121556Z-spike-researcher, 2026-12-14. Method: web search; I did not open the pages myself, so facts come from search result summaries. Many are blog posts (marked "lead"). Official docs were not fetched directly, which is the main gap.

## 1. PostgreSQL ILIKE vs pg_trgm GIN vs tsvector prefix: latency, relevance, table size

Answer: For a few thousand rows, all three are fast enough (a sequential scan of a few thousand short rows takes low single-digit milliseconds; my conclusion, not measured). A plain `ILIKE '%term%'` only becomes noticeable from the hundreds of thousands of rows. A trigram GIN index serves arbitrary substring matches; full-text search is word-based, ranks better, but handles mid-word substrings poorly.

Rests on (all blog leads, no official benchmark found):
- B-tree cannot serve `%term%`, so Postgres does a sequential scan; a `gin_trgm_ops` index turns it into a bitmap scan and also serves `foo%` ([bodanthebackend.com](https://bodanthebackend.com/articles/en/postgresql-like-ilike-performance/), [querysharp.com](https://querysharp.com/blog/how-to-optimize-like-queries-postgresql)).
- Reported numbers: 1M rows, `LIKE '%laptop%'` 2,847 ms to 43 ms with the index. In another test, 300,001 rows: ILIKE 91 ms, FTS unindexed 22 ms, FTS with GIN 1 ms ([runxbuild.com](https://www.runxbuild.com/blog/postgresql-pg-trgm-extension/), [rakibulinux.com](https://www.rakibulinux.com/blog/postgresql-full-text-search-guide)). By extrapolation (my conclusion), 91 ms at 300k rows implies roughly 0.3 ms per thousand rows, so a few thousand rows costs about 1 ms-ish for ILIKE.
- Trigram limits: patterns under 3 characters cannot use the index effectively; GIN takes about 2-3x the column's space ([querysharp.com](https://querysharp.com/blog/how-to-optimize-like-queries-postgresql)). Official pg_trgm docs: https://www.postgresql.org/docs/18/pgtrgm.html (cited by search, not read).
- Relevance: FTS gives stemming and ranking but prefix/substring autocomplete is rated limited; pg_trgm is rated better for autocomplete and fuzzy names ([tutorials.technology](https://tutorials.technology/tutorials/postgresql-full-text-search-tutorial-2026.html)). FTS stemming depends on a language config and there is no Croatian dictionary in stock Postgres (from memory, unconfirmed).

Not found: an independent benchmark at "few thousand rows" or a published threshold where plain ILIKE gets slow. Settling it: run `EXPLAIN ANALYZE` on generated data at 5k, 50k, 500k rows.

## 2. Testing PostgreSQL-only features when tests run on H2

Answer: H2's PostgreSQL mode does not support `pg_trgm` or `unaccent`; Testcontainers with a real PostgreSQL is the usual answer. Build-time cost: I found no measured figure.

Rests on:
- An H2 maintainer said UNACCENT is PostgreSQL specific and not supported (old thread; [H2 group](https://groups.google.com/g/h2-database/c/BvA78o8luro)). A `CREATE ALIAS` workaround works on H2 only.
- A project issue reports PostgreSQL exposed defects H2 hid (including unaccent) and recommends Testcontainers ([spring-boot-specification-repository #72](https://github.com/borja-glez/spring-boot-specification-repository/issues/72)). pg-mem does not support pg_trgm either ([helpmetest.com](https://helpmetest.com/blog/postgresql-testing-testcontainers/)).
- Spring Boot has first-class Testcontainers support; needs Docker ([Vaadin docs](https://vaadin.com/docs/latest/building-apps/forms-data/replace-h2)). `CREATE EXTENSION` needs a privileged role; use a migration run as that role or an init script ([testcontainers-java #2728](https://github.com/testcontainers/testcontainers-java/issues/2728)).
- Reference migration test example: [reflectoring.io](https://reflectoring.io/spring-boot-flyway-testcontainers/).

Not found: build-time numbers. From memory (unconfirmed): a container start is a few seconds, one-off per suite if the container is shared/static. Settling it: time one CI run with a singleton container.

## 3. Case- and accent-insensitive matching in PostgreSQL

Answer: Three options. (a) `unaccent` extension + `lower()`/ILIKE: works with LIKE; indexable via a trigram GIN index on an expression, but see caveat. (b) Nondeterministic ICU collation (e.g. `und-u-ks-level1`): LIKE is unsupported up to PostgreSQL 17 and works from 18; index support for LIKE is still a problem. (c) A normalised, precomputed search column (stored lowercase, unaccented): works with LIKE and with a plain trigram GIN index, and is the simplest portable option (my conclusion).

Rests on:
- Nondeterministic collations raise "nondeterministic collations are not supported for LIKE" through PG 17; PG 18 added support ([depesz](https://www.depesz.com/2025/01/10/waiting-for-postgresql-18-support-like-with-nondeterministic-collations/), [databaserookies](https://databaserookies.wordpress.com/2025/09/06/postgresql-case-insensitive-search-handling-like-with-nondeterministic-collations/comment-page-1/), [Postgres list](https://www.postgresql.org/message-id/ba826053-a7af-43d8-9fd3-ddfbcb28104e%40manitou-mail.org)). Regex still unsupported; pattern-ops indexes are not compatible with case-insensitive collations ([Django forum, PG16](https://forum.djangoproject.com/t/icontains-lookup-when-using-nondeterministic-collations-in-postgres-fails/25696)).
- `unaccent` is the usual way without nondeterministic collations ([chat2db](https://chat2db.ai/resources/blog/postgres-citext-case-insensitive)).
- Caveat from memory, unconfirmed: `unaccent()` is declared STABLE, not IMMUTABLE, so it cannot be used directly in an index expression; people wrap it in an IMMUTABLE SQL function, or store the result in a column (which avoids the problem).
- Whether the Croatian "č" and "ć" fold under unaccent's default rules: not confirmed; test it. Settling it: `SELECT unaccent('čćžšđ')`. Note "đ" may need a custom rules entry (unconfirmed).

## 4. Escaping `%`, `_` and the escape character in JPQL under Hibernate 6

Answer: Escape the user input in Java (backslash first, then `%` and `_`), and state the escape in the query: `like concat('%', :q, '%') escape '\'` (written `'\\'` inside a Java string).

Rests on:
- Since Hibernate 6.1.7 an explicit `escape '\'` is rendered for LIKE (HHH-15736) for cross-database portability; the forum recommends writing ESCAPE explicitly ([Hibernate forum](https://discourse.hibernate.org/t/it-is-necessary-to-write-redundant-escape-after-every-like-expression/9079), [other thread](https://discourse.hibernate.org/t/why-does-hibernate-6-automatically-escape-backslashes-when-rendering-like-predicates/7420)).
- Order matters: replace `\` first, otherwise you double-escape ([asbnotebook](https://asbnotebook.com/escaping-special-characters-while-querying-database-jpa/)). Criteria API `cb.like` also takes an escape char.
- MySQL/MariaDB quirk exists; not relevant on PostgreSQL.

Not found: an official Hibernate documentation statement; verify with a test on the actual Hibernate version.

## 5. Search-as-you-type: debounce, minimum length, screen reader announcements

Answer: Sources converge on about 200-400 ms debounce (300 ms typical; longer, about 350 ms, for slow backends) and a minimum of 2-3 characters; no source is a formal UX guideline. Announce results with a polite live region updated only when a request completes (e.g. "12 results", "No results for X"), not per keystroke.

Rests on (all blog leads; no official guideline located): [techinterview.org](https://www.techinterview.org/post/3233475061/build-search-as-you-type-input-frontend/), [dev.to guide](https://dev.to/ahr_dev/beyond-debounce-the-complete-guide-to-fast-smooth-search-ux-442d), [137foundry](https://137foundry.com/articles/how-to-build-search-as-you-type-debounce-relevance), [mironsoft live regions](https://www.mironsoft.de/en/blog/alpine-live-regions-aria-live-announcing-dynamic-content). Also: add an Enter path that searches immediately; show a hint when under the minimum; combobox pattern if a suggestion list is used (role=listbox/option, aria-expanded, aria-activedescendant).

Not found: separate numbers for slow mobile networks. My conclusion: use a fixed 300-400 ms and cancel stale requests rather than lengthening the delay. The WAI-ARIA Authoring Practices and Nielsen Norman sources were not reached; checking them would settle it.

## 6. Flutter: SearchBar/SearchAnchor vs TextField; debounce and cancellation with Dio

Answer: `SearchAnchor`/`SearchBar` is the Material 3 component and has an official "async and debouncing" sample (500 ms). For a field that filters a list on the same page, a plain `TextField` (or `SearchBar` alone) is simpler, because `SearchAnchor` opens a separate search view with its own suggestions list (my conclusion). Debounce with a `Timer` reset per keystroke; cancel the previous request with a `CancelToken` and ignore results of superseded requests.

Rests on: [SearchAnchor API](https://pub.dev/documentation/material_ui/latest/material_ui/SearchAnchor-class.html), [getwidget.dev](https://www.getwidget.dev/blog/flutter-search-bar-widgets/), [Medium tutorial](https://medium.com/@debasmitasarkar.93/implementing-search-as-you-type-with-flutter-5ca3704b098d). Cancel previous token, create a new one before each `dio.get(cancelToken:)`; check `mounted` after await. `CancelToken` does not cancel `ResponseType.stream` ([dio #2025](https://github.com/cfug/dio/issues/2025)); not relevant for JSON.

Not found: a source combining all of this. A cancelled Dio request throws `DioException` of type cancel, which must be caught and ignored (from memory, unconfirmed here).

## 7. Responsive product table on a narrow screen, plain CSS

Answer: Horizontal scroll inside a focusable wrapper is the safest accessible default and suits comparing columns. Stacked cards work for four columns (name, code, category, price) but need ARIA roles restored and screen reader testing. Hiding columns is the weakest, as content disappears for everyone (my conclusion; sources did not rate it).

Rests on: [Mass.gov](https://www.mass.gov/info-details/creating-html-tables-for-websites-and-applications), [Chrome for Developers](https://developer.chrome.com/docs/modern-web-guidance/guides/ui-atoms/responsive-table), [accessibility.build](https://accessibility.build/guides/accessible-data-tables), [pwdmag](https://pwdmag.co.uk/table-in-responsive-web-design-modern-patterns-and-css-techniques).
- Scroll: wrapper `overflow-x: auto`, `role="region"`, `aria-labelledby`, `tabindex="0"`, visible focus outline, table `min-width`.
- Stacked: `display: block` on table parts removes table semantics in the accessibility tree; restore with role=table/rowgroup/row/columnheader/cell; labels via `td::before { content: attr(data-label) }`; Chrome suggests a container query. Text from `::before` content support in screen readers varies (from memory).
- Not checked: WCAG 1.4.10 Reflow wording directly; sources say scrolling is permitted for data tables (second-hand).

## Surprises

- PostgreSQL 18 changes the collation picture (LIKE with nondeterministic collations). The PostgreSQL version the project runs decides whether option (b) in question 3 is open.
- The `unaccent` immutability issue (question 3) is from memory and matters for any expression index; verify early.
- Trigram search ignores terms under 3 characters, which interacts with the minimum input length in question 5: a 2-character minimum falls back to a sequential scan (cheap at this table size).
- Escaping and the backslash default (question 4): PostgreSQL's default LIKE escape is already backslash, so the explicit ESCAPE is mostly belt and braces there.
- Almost everything above is from blog posts, not official docs or benchmarks.
