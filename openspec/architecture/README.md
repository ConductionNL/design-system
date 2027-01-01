# Architecture decisions of design-system

Design-system keeps its own decision records here, in the short MADR form: status, date, context, decision, consequences, alternatives.

- `adr-NNN-<slug>.md` is for design-system's own later decisions.
- `adr-op-NNN-<slug>.md` is for the OpenProject board canon. The number is the original decision number, so `adr-op-041` is cited as ADR-OP-041. The range never collides with the organisation-wide records `adr-001` to `adr-146` in hydra.
- `adr-op-000-not-adopted.md` lists the decisions we refused, with the reason.

The plugin repositories (openproject-thematiq and openproject-portfoliq) link to these files and copy none of them. The mapping from the original decisions is in `openspec/changes/adopt-gina-openproject-boards/ADR-MAP.md`.

## Index

| Record | Applies to | Status |
|---|---|---|
| [ADR-OP-001: Record architecture decisions](adr-op-001-record-architecture-decisions.md) | design-system | Accepted |
| [ADR-OP-002: Screens are .dc.html boards built into static pages](adr-op-002-screens-are-dc-html-boards-built-into.md) | design-system | Accepted |
| [ADR-OP-003: Only the OpenProject screens change; Mail, Calendar, Tasks import frozen copies](adr-op-003-only-the-openproject-screens-change-mail-calendar.md) | design-system | Accepted |
| [ADR-OP-004: Shared shell components](adr-op-004-shared-shell-components.md) | design-system | Accepted, amended |
| [ADR-OP-005: Portfolios, value streams, trains are projects](adr-op-005-portfolios-value-streams-trains-are-projects.md) | openproject-portfoliq | Accepted |
| [ADR-OP-006: Scaled agile on work package types](adr-op-006-scaled-agile-on-work-package-types.md) | openproject-portfoliq | Accepted |
| [ADR-OP-007: Portfolio project menu through props on OpNav](adr-op-007-portfolio-project-menu-through-props-on-opnav.md) | design-system | Accepted, amended |
| [ADR-OP-008: Board height fits content](adr-op-008-board-height-fits-content.md) | design-system | Accepted |
| [ADR-OP-010: OpenSpec for changes](adr-op-010-openspec-for-changes.md) | design-system | Accepted |
| [ADR-OP-011: Design in the UI, then spec, then build](adr-op-011-design-in-the-ui-then-spec-then.md) | design-system | Accepted |
| [ADR-OP-012: Hierarchy follows the way of working](adr-op-012-hierarchy-follows-the-way-of-working.md) | openproject-portfoliq | Accepted |
| [ADR-OP-013: Delivery through Forgejo](adr-op-013-delivery-through-forgejo.md) | openproject-portfoliq | Proposed, waiting for an answer to the open question in the decision |
| [ADR-OP-014: Value streams are labels](adr-op-014-value-streams-are-labels.md) | openproject-portfoliq | Accepted |
| [ADR-OP-015: Two plugins: thematiq for the look, planniq for logic](adr-op-015-two-plugins-thematiq-for-the-look-planniq.md) | openproject-thematiq and openproject-portfoliq | Accepted |
| [ADR-OP-016: Build on OpenProject 17 Community, one pinned release](adr-op-016-build-on-openproject-17-community-one-pinned.md) | openproject-thematiq and openproject-portfoliq | Accepted |
| [ADR-OP-017: Planning model on OpenProject's own objects; ids are OpenProject's](adr-op-017-planning-model-on-openproject-s-own-objects.md) | openproject-portfoliq | Accepted |
| [ADR-OP-018: Extension points before core patches](adr-op-018-extension-points-before-core-patches.md) | openproject-thematiq | Accepted |
| [ADR-OP-019: One change per buildable slice, traced screen to PR](adr-op-019-one-change-per-buildable-slice-traced-screen.md) | openproject-thematiq and openproject-portfoliq | Accepted |
| [ADR-OP-020: Built screens are checked against the twin](adr-op-020-built-screens-are-checked-against-the-twin.md) | openproject-thematiq | Accepted |
| [ADR-OP-021: One shell for both products](adr-op-021-one-shell-for-both-products.md) | design-system | Accepted, amended |
| [ADR-OP-022: Lists and pages share one set of conventions](adr-op-022-lists-and-pages-share-one-set-of.md) | design-system | Accepted |
| [ADR-OP-023: Home follows the person and the role](adr-op-023-home-follows-the-person-and-the-role.md) | design-system | Accepted, amended |
| [ADR-OP-024: Projects list grouped by portfolio; New project from way of working](adr-op-024-projects-list-grouped-by-portfolio-new-project.md) | openproject-portfoliq | Accepted |
| [ADR-OP-025: Project overview follows the way of working](adr-op-025-project-overview-follows-the-way-of-working.md) | openproject-portfoliq | Accepted |
| [ADR-OP-026: Work items list and detail](adr-op-026-work-items-list-and-detail.md) | design-system | Accepted, amended |
| [ADR-OP-027: Boards, backlogs and teams](adr-op-027-boards-backlogs-and-teams.md) | design-system and openproject-portfoliq | Accepted |
| [ADR-OP-028: Portfolios, programs and trains](adr-op-028-portfolios-programs-and-trains.md) | openproject-portfoliq | Accepted |
| [ADR-OP-029: Goals are work items with check-ins](adr-op-029-goals-are-work-items-with-check-ins.md) | openproject-portfoliq | Accepted |
| [ADR-OP-030: Timelines follow projects](adr-op-030-timelines-follow-projects.md) | openproject-portfoliq | Accepted |
| [ADR-OP-031: Finances, hours and resources](adr-op-031-finances-hours-and-resources.md) | openproject-portfoliq | Accepted |
| [ADR-OP-032: Delivery pages](adr-op-032-delivery-pages.md) | openproject-portfoliq | Accepted |
| [ADR-OP-033: Reports, decisions, workflows, service desk](adr-op-033-reports-decisions-workflows-service-desk.md) | openproject-portfoliq | Accepted |
| [ADR-OP-034: Meetings, wiki and news](adr-op-034-meetings-wiki-and-news.md) | design-system | Accepted |
| [ADR-OP-035: Administration, types and roles](adr-op-035-administration-types-and-roles.md) | design-system and openproject-portfoliq | Accepted |
| [ADR-OP-039: Check every page against its board (1,848 lines)](adr-op-039-check-every-page-against-its-board-1.md) | openproject-thematiq | Accepted |
| [ADR-OP-041: Simulation server](adr-op-041-simulation-server.md) | openproject-portfoliq | Proposed, waiting for an answer to the open question in the decision |
| [ADR-OP-000: Fork decisions not adopted](adr-op-000-not-adopted.md) | design-system, openproject-thematiq, openproject-portfoliq | Accepted |
