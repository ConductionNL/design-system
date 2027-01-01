# Questions for Ruben, with a recommendation each

1. **Who moves the files?** Her repo is private, so cloud workers cannot do the import. Options: (a) a laptop session copies the kept files onto a design-system branch in one commit; (b) Gina opens one PR from a clean branch on her fork with only the kept files. Recommendation: (b) if she wants the authorship visible, (a) otherwise; never her 917-commit history, and no cloud story may name her repo.
2. **Prefix for the portfolio boards:** `Pf` under `screens-src/zuiddrecht/` with `apps/portfoliq.json` (recommended; a folder would make it an organisation set with its own palette) or another prefix you prefer.
3. **The twin's project menu items:** OpenProject's modules in her one-level layout (Overview, Work packages, Boards, Backlogs, Gantt, Calendar, Team planner, Meetings, Wiki, Time and costs, News, Members, Project settings)? Team planner is an Enterprise add-on in OpenProject; keep it on the board or drop it with the editions? Recommendation: OpenProject's names, Team planner dropped.
4. **Ask AI pill in the search field:** memory says it is specced in thematiq (#4314, #4325). Keep it on the boards? Recommendation: keep, since the spec exists.
5. **Favourites star in the bar:** adopt? Recommendation: yes, cheap and real in both products.
6. **Example world:** her registry (Schleswig-Holstein, 32 projects, 244 work packages, Lyon, Kassel) becomes Zuiddrecht with Northwind rollout Voorbeeldzaken and the names on main? Recommendation: yes for the twin; her ministry and Commission registries go to portfoliq as example data sets (its stories 44, 45), her Schleswig-Holstein set can be the "region" set there.
7. **ADR home:** `design-system/openspec/architecture/adr-001…` for board decisions, plugin ADRs to the plugin repos, a ledger ADR for the rejected ones (recommended), or her `docs/adr/` with an `OP-` range kept as one block?
8. **`OpAllBoards` and `OpAllWiki`:** OpenProject Community has no global boards or wiki page. Keep as twin boards marked "not in OpenProject", move to portfoliq, or drop? Recommendation: portfoliq.
9. **Forgejo and the Development tab (`OpWorkItemCode`, OpDelivery pages, her ADR 0013):** in scope for portfoliq at all? Recommendation: park under portfoliq as "later", not on the twin.
10. **Her ADR 0041 (simulation server):** a product decision for portfoliq, not a board one. Decide there?
11. **Fonts in the runtime:** the 126 literals are a follow-up story (S13). Accept the token font by name for now (S2) and the variable later? Recommendation: yes.
12. **The 20 new twin pages:** accept all (onboarding tour, simplified mode, OpAccount, global meetings, news, admin types and roles, wiki minutes), or only those with an OpenProject Community counterpart? Recommendation: all; the tour and simplified mode are shell work thematiq can do.

## Decided by Ruben, 30 December 2026

- **ADR home (question 7):** ADRs live in `design-system/openspec/architecture/`. Gina's accepted and amended ADRs go there in a range of their own that keeps her numbers: `adr-op-NNN-<slug>.md` (her 0041 is `adr-op-041`, cited as ADR-OP-041), so a reference to "her ADR 0041" still resolves and no key collides with hydra's `adr-001` to `adr-146` (gate 95). This covers her board, twin and plugin decisions alike; the plugin repos link to them instead of copying, so no hand-over issues. Design-system's own later board decisions use `adr-NNN`. The rejected fork decisions get one ledger ADR in the same range (`adr-op-000-not-adopted.md`).
- **The 20 new twin pages (question 12):** all accepted.
- **`OpAllBoards` and `OpAllWiki` (question 8):** move to the Pf family as `PfAllBoards` and `PfAllWiki` (app id `portfoliq`), with aliases from the old names in `board-aliases.json`; specified in openproject-portfoliq `portfolio-global-modules` and `portfolio-boards-and-widgets`. The twin gallery holds 18 new pages.
- **Forgejo and the Development tab (question 9) and her ADR 0041 (question 10):** planned in openproject-portfoliq (`portfolio-delivery`, `portfolio-simulations`), not on the twin. `OpWorkItemCode` and the delivery boards stay `Pf*` boards.
