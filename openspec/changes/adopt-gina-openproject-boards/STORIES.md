# Drafted stories

Repo: ConductionNL/design-system (main is the deploy branch; board PRs merge on local green and the gallery). Epic: "Gina's OpenProject boards become the Op* canon". Labels per story: `priority:N`, `points:N`, `model:opus`, `status:ready`. S1 is not a cloud story (private source).

| # | Story | Points | Order | Depends on | Who |
|---|---|---|---|---|---|
| S1 | As a designer, I want Gina's twin and portfolio boards and runtime on a design-system branch, with our OpHeader/OpNav frozen as the Classic copies for the pitch boards, so that every later fix is a normal PR on public files | 5 | 1 | none | laptop session or Gina's PR from her fork |
| S2 | As a user of the gallery, I want every OpenProject board to wear the light bar of its token set, the organisation emblem, the token font and no root zoom, so that OpenProject looks like the Nextcloud of the same set | 3 | 2 | S1 | cloud |
| S3 | As a reader, I want the boards and runtime to say "work package" everywhere, so that the boards match OpenProject's own word | 2 | 2 | S1 | cloud |
| S4 | As a reader, I want work packages to carry OpenProject's numeric #ids on every board and in the runtime, so that the boards promise nothing the product cannot keep | 5 | 3 | S1, S3 | cloud |
| S5 | As a reader, I want one example world (Zuiddrecht, Northwind rollout Voorbeeldzaken, the names on main) across every OpenProject board, so that the twin and the Nextcloud boards tell one story | 3 | 3 | S1 | cloud |
| S6 | As a user, I want the project menu to list OpenProject's modules in one level with views as pills, with portfolio modules only where the plugin adds them, so that the twin's menu is the one Ruben decided | 3 | 3 | S1 | cloud |
| S7 | As a maintainer, I want the 89 portfolio boards under the `Pf` prefix and app id `portfoliq` with their own rows, so that the twin's boards and the portfolio plugin's boards are separable | 5 | 4 | S1, S3, S4 | cloud |
| S8 | As a maintainer, I want no edition, community, upgrade, ministry or Commission boards in the gallery and no dead world branches in the runtime, so that the gallery shows one twin | 2 | 2 | S1 | cloud |
| S9 | As a visitor of identity.conduction.nl/screens, I want the new twin pages in rows with captions and capabilities, so that I can find every OpenProject screen | 3 | 5 | S1, S7, S8 | cloud |
| S10 | As an architect, I want the accepted ADRs from the fork in design-system's own ADR home and the plugin ADRs handed to their repos, so that the decisions behind the boards are findable | 3 | 2 | none | cloud |
| S11 | As a builder of openproject-thematiq, I want the twin specs from the fork in openspec with the wording fixed and a `screens.md` per spec, so that stories can trace a board to a requirement | 5 | 4 | S3, S4 | cloud |
| S12 | As a maintainer of the demo, I want compdiff rows for `OpNav` and `OpGlobalMenu` and an accessibility check over the OpenProject boards, so that the shell is measured against the live plugin and WCAG AA | 2 | 6 | S2, thematiq #200 | cloud |
| S13 | As a maintainer, I want the runtime's fonts and colours to come from the token variables instead of 126 literals, so that `?ds=` themes what the runtime draws (dialogs, menus, boards) too | 3 | 5 | S2 | cloud |
| S14 | As a builder, I want the pipeline spec (`op-board-pipeline`) merged and tested (`test_build.py` for the runtime copy, the registry freshness check and the link rewrite), so that the three build changes cannot regress silently | 2 | 2 | S1 | cloud |

Total: 46 points. Critical path: S1 (laptop) then S2, S3, S8 in parallel, then S4, S5, S6, then S7, then S9. S10 and S14 can start at once.

Every cloud story must carry in its body: the board names it touches, the fix as a before/after example, the grep read-back it must show, and "rebuild with `build.py --only`, commit sources and outputs". None may reference Gina's repositories.
