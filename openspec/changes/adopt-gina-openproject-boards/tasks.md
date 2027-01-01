# Tasks

Grouped by story (see `STORIES.md`). Each story is one PR on design-system main, diff check green, build of the touched boards run, gallery checked on identity.conduction.nl.

## S1 Import (laptop or Gina's fork, not cloud)
- [ ] Branch from main; rename our `OpHeader.dc.html` and `OpNav.dc.html` to `OpHeaderClassic` and `OpNavClassic`; point `MlHeader` and `MlWorkPackageEmails` at them (her 2 + 4 line diff)
- [ ] Copy her 25 replacing, 20 new and 10 remaining shared-part boards (not her `OpHeaderClassic`/`OpNavClassic`), the 89 portfolio boards still under their `Op` names, `op-twin.js`, `op-agile.js`, `op-hours-cal.js`, `registry/op-registry.json`, `scripts/screens/op_registry.py`
- [ ] Apply her `build.py` copy loop and guards and her `flatten.py` link and stdin changes to current main's files by hand (do not take her files: main moved)
- [ ] Delete `OpNavNested`; add `OpProjectSettings -> OpProjectInformation` to `screens-src/board-aliases.json`
- [ ] Merge her `apps/openproject.json` rows and captions into ours, minus the Ec, Min, Roles, Editions, Community and Onboarding rows (Onboarding boards come in under the Admin row)
- [ ] Full build, `capabilities.py --no-fetch`, commit sources and outputs, open the PR with the trial screenshots

## S2 Shell: bar, zoom, font
- [ ] `OpHeader`: delete the classic bar CSS, the `banner` toggle and localStorage key; brand block in `DqHeader` order with the token-set emblem (`data-sc-org`)
- [ ] `op-twin.js`: `ZOOM = 1`, remove the `html{zoom}` style injection and every `/ ZOOM` measure; ground from `--sc-work-ground`
- [ ] Replace `'Lato'` by `'Fira Sans'` in sources (tokenised by `flatten.py`) and by unquoted `Fira Sans` or `var(--sc-font)` in the runtime; drop the Lato font links; revert the OpenProject set in `design-systems.json` to the system font (her change)
- [ ] Fix the SVG `d="<circle"` icon string in the runtime
- [ ] Rebuild all Op boards; compare `OpHeader`, `OpHome`, `OpWorkPackages` at `?ds=zuiddrecht`, `conduction`, `northwind`

## S3 Wording
- [ ] `work item` to `work package` (three casings) in sources, runtime, `openproject.json` captions and notes, `OpHeader current=` and `OpNav active=` values; check `i18n/glossary.json`
- [ ] Grep read-back: zero `work item` in `screens-src/zuiddrecht/Op*`, `Pf*`, `op-*.js`

## S4 Numeric ids
- [ ] Every item in `registry/op-registry.json` gets a `num` (OpenProject style, five digits, unique)
- [ ] Runtime shows `#num` wherever it draws a key; `keyOf` accepts both; links use `?id=num`
- [ ] Script that rewrites literal keys in board text from the registry; run it, read the diff, rebuild
- [ ] Remove the letter-key legend from `OpHowItWorks` and `OpAdminTypes` if present

## S5 One example world
- [ ] Registry: Schleswig-Holstein, Lyon, Kassel, Kiel become Zuiddrecht, Northwind rollout Voorbeeldzaken, the ministry and the names on main (Bas Hendriks, Tom Achterberg, Priya Raman, Olivia Brandt)
- [ ] Remove `OPREG_EC`, `OPREG_MIN`, the `MIN`/`EC` branches and `PAGES` world switch from the runtime; delete `op-registry-ec.js`, `op-registry-min.js` from the build; hand `registry/op-registry-ec.json` and `op-registry-min.json` to openproject-portfoliq (stories 44, 45) and delete them here

## S6 OpNav defaults for the twin
- [ ] Default groups and items are OpenProject's modules; remove `edition`, `hideEnterprise`, `NAV_EE`, `open`, `current` props; keep `items`, `links`, `kind`, `hide`, `count`, `show`
- [ ] Every `Op*` board that passed `open=`/`current=` loses them; `OpWorkPackageNextcloud` checked on the new nav
- [ ] `OpGlobalMenu` and `OpHeader` apps grid: Nextcloud apps on the first screen, portfolio modules behind a prop

## S7 Portfolio boards to Pf
- [ ] Rename the 89 boards to `Pf*` (table in `board-classification.txt`), rewrite every `href`, `dc-import name=`, `page()` call and `PAGES` entry; `apps/portfoliq.json` with rows; thumbs
- [ ] `fleet-apps.json` and the checkout for `capabilities.py`; `Pf*` boards pass `items=` to `OpNav` for their modules

## S8 Drop editions and the two worlds
- [ ] Do not import the 19 edition boards and the 99 `OpMin*`/`OpEc*` boards (S1 already skips them); remove their rows, captions and any link to them from imported boards (grep `OpEdition|OpCommunity|OpUpgrade|OpMin[A-Z]|OpEc[A-Z]`)

## S9 Gallery rows and captions
- [ ] Rows for the new twin pages (global modules, onboarding, admin); captions in the Conduction voice (writing skill); `capabilities.py` run; `components.py` run

## S10 ADRs
- [ ] Create `openspec/architecture/` in design-system; write Gina's accepted and amended ADRs from `ADR-MAP.md` as `adr-op-NNN-<slug>.md` with her numbers (board, twin and plugin ones); ledger `adr-op-000-not-adopted.md` for the rejected ones
- [ ] README index; the plugin repos link to the `adr-op-` files (one line each in their openspec/config.yaml context), no copies and no hand-over issues

## S11 Twin specs
- [ ] Bring the twin `op-*` specs in (shell, home, screen-build, components, notifications, work-item-detail, project-work-items, global-work-items, global-meetings, global-wiki, global-boards, admin-roles, administration, create-work-item, people-and-account, onboarding, my-board, project-boards, backlogs, project-planning, work-item-types) as `openspec/specs/` with the wording fixed and a `screens.md` per spec naming its boards
- [ ] Specs that describe plugin behaviour go to openproject-thematiq's openspec, with the boards linked by gallery id

## S12 compdiff and checks
- [ ] `workspace-demo .github/compdiff/northwind.tsv`: keep the six rows; add `OpNav` and `OpGlobalMenu` rows once thematiq #200 (one-level menu) lands
- [ ] An accessibility check over the OpenProject boards in the screens pipeline (her e2e found two contrast defects on the blue bar; the light bar needs the same check)

## S15 OpAllBoards and OpAllWiki to the Pf family
- [ ] Rename `OpAllBoards` to `PfAllBoards` and `OpAllWiki` to `PfAllWiki`, add both aliases to `screens-src/board-aliases.json`, rewrite every `href`, `dc-import name=` and `page()` call, move the rows from `apps/openproject.json` to `apps/portfoliq.json`, rebuild both with thumbs
