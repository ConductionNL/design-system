# Her ADRs 0001 to 0041 against ours

Where ours live: design-system has no ADRs (no `docs/`, no `openspec/architecture/`). Hydra's org ADRs are `adr-001` to `adr-112` in `hydra/openspec/architecture/`; the numbering overlap with hers is only cosmetic, the subjects do not overlap (hydra 001 to 041 are data layer, API, frontend, security, i18n, testing, gates, manifests, widgets). Memory rule: app ADRs in `{app}/openspec/architecture/adr-NNN-slug.md`.

Decided (Ruben, 30 Dec 2026): `design-system/openspec/architecture/` holds them, Gina's in a range of their own that keeps her numbers (`adr-op-NNN-<slug>.md`), the plugin ones (TQ, PQ below) included; the plugin repos link to them. Rejected fork decisions are recorded once in `adr-op-000-not-adopted.md` with the 30 December decision that supersedes each.

Verdicts: DS = accept in design-system; DS* = accept amended; TQ = openproject-thematiq; PQ = openproject-portfoliq; R = reject (ledger only).

| Hers | Title (short) | Verdict | Note |
|---|---|---|---|
| 0001 | Record architecture decisions | DS | becomes design-system adr-001 (format: short MADR, as hers) |
| 0002 | Screens are .dc.html boards built into static pages | DS | already practice; merge with `screens-src/README.md` |
| 0003 | Only the OpenProject screens change; Mail, Calendar, Tasks import frozen copies | DS | matches "conduction boards stay"; names `OpHeaderClassic`, `OpNavClassic` |
| 0004 | Shared shell components | DS* | item list of `OpNav` per S6; drop "Ask AI" if Ruben says no |
| 0005 | Portfolios, value streams, trains are projects | PQ | |
| 0006 | Scaled agile on work package types | PQ | |
| 0007 | Portfolio project menu through props on OpNav | DS* | keep `kind`, `links`, `count`, `items`; Pf boards use them |
| 0008 | Board height fits content | DS | matches `build.py` measure; add the three places |
| 0009 | Commit locally, push on request | R | her fork workflow; design-system pushes to main (memory) |
| 0010 | OpenSpec for changes | DS | already in place (`openspec/`); merge into `project.md` |
| 0011 | Design in the UI, then spec, then build | DS | restates "the drawn boards are the UI canon" (Ruben 9 Oct) |
| 0012 | Hierarchy follows the way of working | PQ | |
| 0013 | Delivery through Forgejo | PQ | needs Ruben: is Forgejo in scope at all (Q9) |
| 0014 | Value streams are labels | PQ | |
| 0015 | Two plugins: thematiq for the look, planniq for logic | TQ + PQ | accept with the name portfoliq; the boundary test is good |
| 0016 | Build on OpenProject 17 Community, one pinned release | TQ + PQ | accept; matches "no Enterprise"; 0038 is the one that must go |
| 0017 | Planning model on OpenProject's own objects; ids are OpenProject's | PQ | its "IDs are OpenProject's" line supports S4 |
| 0018 | Extension points before core patches | TQ | thematiq practice already (guarded prepend) |
| 0019 | One change per buildable slice, traced screen to PR | TQ + PQ | matches stories; add the `screens.md` rule |
| 0020 | Built screens are checked against the twin | TQ | this is compdiff; merge with its spec |
| 0021 | One shell for both products | DS* | rewrite: 68 px light bar of the token set, Nextcloud brand order, no blue bar, no Lato, "work package", one-level menu with OpenProject's module names; star and Ask AI pending Q4, Q5 |
| 0022 | Lists and pages share one set of conventions | DS | id first, group rows, filters over tabs, 440 px split |
| 0023 | Home follows the person and the role | DS* | widgets, Add widget and Simplified mode yes; role-driven global menus no (permissions hide) |
| 0024 | Projects list grouped by portfolio; New project from way of working | PQ | the twin's Projects stays OpenProject's list |
| 0025 | Project overview follows the way of working | PQ | |
| 0026 | Work items list and detail | DS* | wording and ids per S3, S4 |
| 0027 | Boards, backlogs and teams | split | boards and backlogs DS; team pages PQ |
| 0028 | Portfolios, programs and trains | PQ | |
| 0029 | Goals are work items with check-ins | PQ | |
| 0030 | Timelines follow projects | PQ | |
| 0031 | Finances, hours and resources | PQ | twin keeps OpenProject's Time and costs |
| 0032 | Delivery pages | PQ | |
| 0033 | Reports, decisions, workflows, service desk | PQ | |
| 0034 | Meetings, wiki and news | DS | Community has all three; minutes as wiki pages is a board convention |
| 0035 | Administration, types and roles | split | admin card and roles DS; the 19 types PQ |
| 0036 | Editions and Community | R | no Enterprise boards |
| 0037 | European Commission screens | R as boards | the data set goes to PQ (example data stories) |
| 0038 | Build for an Enterprise instance | R | contradicts 0016 and Ruben; Community only |
| 0039 | Check every page against its board (1,848 lines) | TQ | accept the five-line decision; the rest is a build log, archived as `docs/build-log-2026-11.md` in thematiq, not an ADR |
| 0040 | CI runs only by hand | R | fleet CI runs on push |
| 0041 | Simulation server | PQ, needs Ruben | a new product surface; not a board decision (Q10) |

Counts: DS 9, DS* 5, split 2, TQ 3, TQ + PQ 3, PQ 13, R 5, R as boards 1.
