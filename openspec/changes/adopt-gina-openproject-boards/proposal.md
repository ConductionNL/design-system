# Adopt Gina's OpenProject boards as the Op* canon

Change for ConductionNL/design-system. Drafted 30 December 2026 by agent D1 for Ruben; not pushed.

## Why

Gina drew about 250 OpenProject boards in a private fork of design-system (917 commits since the merge base). Ruben decided on 30 December that her screens become the OpenProject canon, with six corrections: the one-level project menu with views as pills, a top bar that follows the Nextcloud bar of the token set, one look across every OpenProject board, "work package" and numeric ids, the portfolio functionality in a separate plugin (ConductionNL/openproject-portfoliq), and no Enterprise boards. The conduction (Nextcloud) boards stay as approved.

Her fork is the same board format as ours (`screens-src/zuiddrecht/Op*.dc.html`, flattened by `scripts/screens/build.py`), so the move is a file import plus a short list of mechanical fixes, not a port. The trial in this folder (a local throwaway branch) built four of her boards with our unchanged flattener in 9 seconds; only three script changes of hers are needed.

## What changes

1. **Her twin boards replace ours.** 25 of our 30 Op* boards are replaced by hers with the same name; 20 new twin pages and 12 shared parts come in. `OpNavNested` goes (menu decision). `OpWorkPackageNextcloud` stays and is re-based on her `OpNav`. Our current `OpHeader` and `OpNav` are kept as `OpHeaderClassic` and `OpNavClassic` for the approved Mail, Calendar and Tasks pitch boards (`Ml*`, `Cl*`, `Tb*`), which keep their look.
2. **Her 89 portfolio boards move to their own prefix** `Pf*` under app id `portfoliq` (`apps/portfoliq.json`, own gallery rows), so the twin's boards and the portfolio plugin's boards are separable in `screens.json`, the gallery and compdiff.
3. **Her 99 OpMin*/OpEc* boards are not imported.** Their registries (`op-registry-min.json`, `op-registry-ec.json`) are handed to openproject-portfoliq as example data sets (its stories 44 and 45). Her 19 edition, community and upgrade boards are dropped.
4. **Fixes applied to every imported board before it is canon:** light bar by default with the organisation emblem and the Nextcloud brand order; no root zoom; the token font instead of Lato (boards and runtime); "work package" instead of "work item"; numeric `#ids` instead of letter keys; one example world (Zuiddrecht, Northwind rollout Voorbeeldzaken, the names of upstream main) instead of Schleswig-Holstein, Lyon and Kassel; `OpNav` defaults to OpenProject's module names (Gantt, Calendar, Time and costs, News) with the portfolio modules only on `Pf*` boards through the `items` prop.
5. **The board pipeline learns three things** (spec delta `op-board-pipeline`): copy the twin runtime (`op-*.js`) next to the built boards; rewrite `Name.dc.html?query#fragment` links; generate the registries (`op_registry.py`) before a build.
6. **Her ADRs come in under design-system's own ADR home** (none exists today): 14 accepted or amended, 9 split or rewritten, 13 belong to the plugin repos, 5 rejected. See `ADR-MAP.md`.
7. **Her twin specs** (about 20 of 51 `op-*` specs) move into design-system or openproject-thematiq as the screens' specs; the portfolio specs are being written by another agent for openproject-portfoliq.

## What does not change

- The conduction boards, the Nextcloud app boards and every other set.
- The gallery, `board.html`, `?ds=` switching and the thumbnail pipeline.
- `compdiff` and `workspace-demo .github/compdiff/northwind.tsv`: the six board names it measures (OpSignIn, OpHeader, OpHome, OpWorkPackages, OpWorkPackage, OpGantt) all survive.

## Feasibility

Feasible. Measured on the trial: build unchanged, flatten unchanged, screens.json stored fields kept, `?ds=northwind` applies the Figtree font and white bar to her boards once Lato is replaced by the tokenised font name. What broke is listed in `design.md`, section "Trial findings".

## Effort

About 45 story points over 14 stories (`STORIES.md`). The import itself is one laptop day (her repo is private, so it cannot be a cloud story); the id change and the portfolio prefix move are the two large mechanical stories.
