# Design: how her boards become ours

## 1. What "set her screens over ours" means in files

Her fork and ours share the pipeline. Both have `screens-src/zuiddrecht/Op*.dc.html` sources, `apps/openproject.json` registrations, `scripts/screens/build.py` and `flatten.py`, `preview/screens/boards/*.html` output, `thumbs/*.webp`, `screens.json`. Neither side has English catalogues for Op boards (`preview/screens/i18n/en/Op*` is empty on both), because the OpenProject boards are drawn in English.

`op-twin.js` is not a build pipeline. It is a 6,663-line browser runtime that `OpHeader` loads on every OpenProject board (with `op-agile.js`, `op-hours-cal.js` and three generated registries `op-registry*.js`). It gives the boards a localStorage store, links from work package keys to pages, drag on boards, and the 90 % zoom. The build only has to copy it next to the boards. Her Windows helpers (`op-scripts/bouw.ps1`, `miniaturen.ps1`) call our `build.py`; they are not needed on Linux.

Her diff outside the Op boards is small: `build.py` (+8 lines: copy `op-*.js`, Windows `timeout` and `--no-sandbox` guards), `flatten.py` (+10: `node -` on stdin for long scripts, `.dc.html?query` link rewriting), `op_registry.py` (new, 19 lines), `design-systems.json` (OpenProject set font to Lato; reject), `MlHeader` and `MlWorkPackageEmails` (import the Classic copies), `docs/build/*` (her compare tooling for the plugin; stays in the plugin repo), `AGENTS.md` (+101, her own agent rules; not imported).

Upstream moved too since the merge base: `flatten.py` (+266 lines, palettes per organisation set), `build.py` (+88, organisation sets, aliases), `design-systems.json` (+1,005), the example data of every Op board (Lyon became Voorbeeldzaken, Marc Dubois became Bas Hendriks, Fira Sans in the header). A git merge of her branch would conflict in all of these; a file import onto current main does not.

### Board classification (her 264 `Op*.dc.html` files)

| Bucket | Count | What happens |
|---|---|---|
| Twin pages that replace ours (same name) | 25 | import, fix, replace |
| Twin pages new | 20 | import, fix, add to gallery rows |
| Twin shared parts | 12 | import; `OpHeaderClassic` and `OpNavClassic` are our current `OpHeader` and `OpNav`, not hers |
| Portfolio boards | 89 | import, fix, rename to `Pf*`, app id `portfoliq` |
| OpMin* and OpEc* (two example worlds) | 99 | not imported; registries go to portfoliq as data sets |
| Editions, Community, Upgrade | 19 | not imported |
| Ours only | 3 | `OpNavNested` removed; `OpWorkPackageNextcloud` kept and re-based; `OpProjectSettings` aliased to her `OpProjectInformation` in `board-aliases.json` |

The full lists are in `board-classification.md` in this change. Three boards sit on the line and need Ruben's word (see `QUESTIONS.md`): `OpAllBoards` and `OpAllWiki` (no OpenProject Community counterpart), `OpWorkItemCode` and the Development tab (Forgejo, delivery: portfoliq).

Twin pages new, by what they are: OpAccount, OpAdminRoles, OpAdminTypes (OpenProject's own admin pages), OpAllWorkItems, OpAllMeetings, OpNews (global modules Community has), OpAllBoards, OpAllWiki (global pages Community lacks), OpHomeSimple (simplified mode), OpOnboarding and three variants (welcome tour), OpProjectActivity, OpProjectInformation, OpWorkItem (full work package page by key), OpWikiMinutes and three variants (minutes as wiki pages).

### Prefix for the portfolio boards

`Pf` is free (every two-letter prefix in `screens-src/zuiddrecht` was counted; `Pl` is planninq, `Pq` pipelinq, `Pt` portaliq). A prefix inside `screens-src/zuiddrecht/` is the right shape, not a folder: a folder under `screens-src/<id>/` is an organisation set in `build.py` (`ORG_SETS`) with its own palette and gallery, which is for a customer look, not for an app. The portfolio boards keep importing `OpHeader`, `OpNav`, `OpTabs` and the runtime, so they stay in the same folder and the same world. `apps/portfoliq.json` gives them rows and the app id, so `screens.json` ids become `portfoliq/PfPortfolios`, compdiff specs can target them separately, and `capabilities.py` reads their specs from the openproject-portfoliq checkout.

Link rewriting on rename: every `href="OpPortfolios.dc.html"` and every `page('OpPortfolios')` in the runtime must follow. `op-twin.js` has a `PAGES` map already (used for the EC and ministry worlds); the rename reuses it.

## 2. The shell after the decisions

| Decision (30 Dec) | Her boards today | Fix |
|---|---|---|
| Project menu: one level, views as pills, no sidebar Create | `OpNav` already draws this (groups Work, Plan, Track; no Create; saved views as pills on the page) | keep; change the default item list to OpenProject's modules (Overview, Work packages, Boards, Backlogs, Gantt, Calendar, Team planner, Meetings, Wiki, Time and costs, News, Members, Project settings); portfolio items (Delivery, Roadmaps, Hours, Budgets, Logs) only through `items=` on `Pf*` boards |
| Top bar follows the Nextcloud bar of the token set | blue 48 px "classic" is the default; a light 68 px "calm" bar exists behind `?banner=calm` and localStorage | make calm the only bar, delete the classic CSS and the toggle; brand block in Nextcloud order (organisation small over the app bold, as `DqHeader`) with the organisation emblem from the token set (`data-sc-org`, the `/_blob` logo) instead of the OpenProject emblem |
| One look, no root zoom | `html{zoom:0.9}` injected by `op-twin.js` (`ZOOM`), Lato everywhere, grey ground `#f8fafc`, ministry at 100 % and Segoe | `ZOOM = 1`; `'Lato'` becomes `'Fira Sans'` in the sources so `flatten.py` tokenises it to `var(--sc-font)` and `?ds=` works; the runtime's 126 hard-coded font strings become the CSS-safe unquoted `Fira Sans` (the runtime is copied, not tokenised); the ground follows `--sc-work-ground` |
| "Work package", numeric ids | "work item" in 146 boards; letter keys `T-455`, `F-412` in 74 boards; the registry already carries `num` for part of the items | word: one `sed` over sources, runtime, `openproject.json` captions, `OpHeader current=`; ids: every registry item gets a `num`, the runtime's `keyOf`/display show `#num`, and the literal keys in board text are rewritten from the registry (script, read back by the diff check) |
| Portfolio in its own plugin | mixed in one row set | `Pf*` prefix, `apps/portfoliq.json`, own rows; `OpGlobalMenu` shows the portfolio modules only when the plugin is present (a prop) |
| No Enterprise boards | 19 boards, `edition=community` and `hideEnterprise` props on `OpNav` and `OpHeader` | boards dropped; the props and `NAV_EE` removed from `OpNav`/`OpHeader` |
| Conduction boards stay | `MlHeader` imports `OpHeaderClassic` in her tree | our current `OpHeader` and `OpNav` are renamed to the Classic names, as frozen copies (her ADR 0003) |

Kept from her bar on Ruben's earlier rulings (memory, 30 Dec): the Ask AI pill in search (specced in thematiq #4314, #4325) and the favourites star. Both need a yes in `QUESTIONS.md`.

## 3. Trial findings (`trial/gina-op-sample`, 4 boards)

Screenshots: attached to the import PR, `<Board>-{before,after}-{zuiddrecht,northwind}.png` for OpHeader, OpNav, OpWorkPackages, OpHome (1440 x 900, Playwright 1.63 with `/opt/google/chrome/chrome`, port 8947, stopped).

Worked without a change: `flatten.py`, `build.py --only`, thumbnails, styled thumbnails, `screens.json` stored fields (`repo`, `capIds`, `specs` kept; only `h` changed). `?ds=northwind` restyled her boards (Figtree, white bar, "Northwind" from the token set) once Lato was replaced.

What broke or needs work:

1. `build.py` must copy `op-*.js` to `preview/screens/boards/` (her 3-line loop), or every board loads the header without its runtime.
2. `flatten.py` must rewrite `Name.dc.html#fragment` and `?query` links (her 4-line change): without it the built `OpHeader` keeps three `OpPeople.dc.html#my-role` links that 404 in the gallery.
3. Fonts live in JavaScript strings, not only in CSS: replacing `Lato,` by `'Fira Sans',` inside a single-quoted JS string broke `op-twin.js` and `OpHome`'s `renderVals` (SyntaxError). The CSS-safe form is the unquoted `Fira Sans,`. The runtime is copied raw, so its 126 font and colour literals are outside the token pipeline: fine for the token font (a CSS variable can be used there instead, a small follow-up), a trap for anyone editing by sed.
4. Her brand block is inverted against the Nextcloud bar ("OpenProject" small over "Gemeente Zuiddrecht" bold is what hers shows; `DqHeader` and our `OpHeader` show the organisation small over the app bold) and uses the OpenProject emblem. Fix in the shell story.
5. Letter keys remain after the wording fix: 96 in the built `OpWorkPackages`, 46 distinct across the sample; the registry has `num` only for the items that existed before the keys.
6. Example data differs from upstream main: her registry says Northwind rollout Lyon, Marc Dubois, Kassel; main says Voorbeeldzaken, Bas Hendriks, the ministry. One data world story.
7. One console error on `OpHome` and `OpWorkPackages`: an SVG `<path d="<circle …">` built by the runtime (an icon string pasted into a `d` attribute). Cosmetic; fix in the runtime story.
8. Heights change: `OpHome` 1548 to 2529, `OpHeader` 1176 to 1400, `OpNav` 800 to 947, `OpWorkPackages` 1360 to 1012; `heights.json` follows the build.
9. `--only` rejects unregistered shared parts (`OpInsights`, `OpTabs`, `OpWidgets`): they are flattened as imports but must be registered in `openproject.json` to be built or thumbnailed on their own, as `OpHeader` and `OpNav` are.
10. `OpNav`'s `open=` and `current=` props (our nested menu) are still accepted by her `OpNav` and ignored, so `OpWorkPackageNextcloud` and the three other boards that pass them build without an edit; the props can go in the same story as `OpNavNested`.

## 4. Pipeline changes (spec delta `op-board-pipeline`)

- `build.py`: after flattening, copy `screens-src/zuiddrecht/op-*.js` to `preview/screens/boards/`.
- `build.py`: `op_registry.py` runs first, or the build checks that `op-registry.js` is newer than `registry/op-registry.json`.
- `flatten.py`: a `href` of the form `Name.dc.html` followed by `?` or `#` is rewritten like a plain `Name.dc.html`.
- `flatten.py`: scripts go to node on stdin (her change; it also removes the 32 k command line limit on Windows).
- Her `--no-sandbox` and `timeout` guards for Windows: take them, they are inert on Linux.

## 5. ADRs

Design-system has no ADR folder (upstream `docs/` does not exist; hydra's org ADRs are `adr-001` to `adr-112` in `hydra/openspec/architecture/`, and the memory rule puts app ADRs in `{app}/openspec/architecture/adr-NNN-slug.md`). Her `docs/adr/0001` to `0041` are numbered like hydra's but are about the twin and the plugins. Proposal: `design-system/openspec/architecture/adr-NNN-<slug>.md` starting at 001, with the accepted twin ADRs; the plugin ADRs go to `openproject-thematiq/openspec/architecture/` and `openproject-portfoliq/openspec/architecture/`; rejected ones are listed once in a ledger ADR ("decisions taken in the fork and not adopted") so the history is findable. The mapping is `ADR-MAP.md`.

## 6. Who can do what

Her repos are private and cloud workers cannot read them (memory `reference_gina-work-lives-in-private-giplat-repos`). So the import (story 1) is laptop work or a PR from Gina's own fork, and every cloud story after it works on files that are already on a design-system branch. No story may say "look at Gina's branch". The import PR carries the files, not her 917 commits.

## 7. Risks

- Size: 146 boards and a 6,663-line runtime land at once. Mitigation: the import PR is one commit of files, then each fix is its own story with the diff check; the gallery is the review surface (identity.conduction.nl/screens, Ruben's rule).
- The runtime hard-codes behaviour per world (`OpMin`, `OpEc` branches, `PAGES`); dropping the worlds leaves dead branches. The runtime story removes them.
- `capabilities.py` reads specs from the app checkouts; `portfoliq` must be in `fleet-apps.json` and checked out next to design-system before the first full run, or its boards get no `capIds`.
- Thumbs: 146 new boards add about 300 webp files; within what the repo already carries (2,144 boards).
