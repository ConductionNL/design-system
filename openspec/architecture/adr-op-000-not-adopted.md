# ADR-OP-000: Fork decisions not adopted

- Status: Accepted
- Date: 2026-12-30
- Applies to: design-system, openproject-thematiq, openproject-portfoliq

## Context

Ruben decided on 30 December 2026 that the OpenProject boards are the Op* canon, with corrections. Some of the decisions that came with them contradict a decision we already hold. They are recorded here once, so nobody argues them again.

## Decision

These decisions are not adopted:

| Number | Title | Why not | Superseded by |
|---|---|---|---|
| 0009 | Commit locally, push on request | The fork's own workflow; design-system pushes to main (memory) | design-system keeps pushing to main |
| 0036 | Editions and Community | No Enterprise boards | ADR-OP-016 (OpenProject 17 Community only) |
| 0037 | European Commission screens | The data set goes to PQ (example data stories) | Example data stories in openproject-portfoliq |
| 0038 | Build for an Enterprise instance | Contradicts 0016 and Ruben; Community only | ADR-OP-016 (OpenProject 17 Community only) |
| 0040 | CI runs only by hand | Fleet CI runs on push | The fleet CI, which runs on every push |

## Consequences

- No board, plugin or story cites these numbers as a source of truth.
- The decision that supersedes each one is named in its row.

## Alternatives considered

Adopting them as drawn. Each row says why that was refused.
