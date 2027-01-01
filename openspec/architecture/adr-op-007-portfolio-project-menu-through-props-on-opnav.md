# ADR-OP-007: Portfolio project menu through props on OpNav

- Status: Accepted, amended
- Date: 2026-12-30
- Applies to: design-system
- Source: decision 0007 of the OpenProject board canon, mapped in `openspec/changes/adopt-gina-openproject-boards/ADR-MAP.md`

## Context

The OpenProject boards and plugins were drawn and decided in a separate line of work. On 30 December 2026 the boards became the OpenProject canon, and each decision behind them was judged against the design system's own. This record keeps decision 0007, "Portfolio project menu through props on OpNav", under its original number.

## Decision

Keep `kind`, `links`, `count`, `items`; Pf boards use them.

This decision is taken over amended: the text above replaces the matching parts of the original, and the rest stands.

## Consequences

- The boards and plugins that follow this decision cite it as ADR-OP-007.
- The plugin repositories link to this file and copy none of it.

## Alternatives considered

The alternatives are listed in the original decision text, which is not part of this repository. The decisions that were rejected outright are in `adr-op-000-not-adopted.md`.
