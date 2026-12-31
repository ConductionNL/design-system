# op-board-pipeline (delta)

## ADDED Requirements

### Requirement: The twin runtime is built next to the boards

The build SHALL copy every `screens-src/zuiddrecht/op-*.js` file to `preview/screens/boards/` after flattening, so a built OpenProject board that loads `op-twin.js` from its header finds it at the same relative path as in the source.

#### Scenario: Runtime present after a build

- **WHEN** `python3 scripts/screens/build.py --only OpHome` runs
- **THEN** `preview/screens/boards/op-twin.js` SHALL be byte-identical to `screens-src/zuiddrecht/op-twin.js`

### Requirement: Registries are generated before the boards

The registries `op-registry.js` SHALL be generated from `screens-src/zuiddrecht/registry/*.json` by `scripts/screens/op_registry.py`, and the build SHALL refuse to run when a registry `.js` is older than its `.json` and no longer holds what `op_registry.py` would write from it (a fresh checkout gives both files nearly the same time, so the time alone does not stop the build).

#### Scenario: Stale registry

- **WHEN** `registry/op-registry.json` is newer than `op-registry.js` and the build runs
- **THEN** the build SHALL stop with a message naming `op_registry.py`

### Requirement: Links with a query or fragment are rewritten

A `href` of the form `<Board>.dc.html?<query>` or `<Board>.dc.html#<fragment>`, with no slash in it, SHALL be rewritten to `<Board>.html` with the query or fragment kept, as a plain `<Board>.dc.html` link is.

#### Scenario: Fragment link

- **WHEN** a board holds `href="OpPeople.dc.html#my-role"`
- **THEN** the built board SHALL hold `href="OpPeople.html#my-role"`

### Requirement: Portfolio boards are a separate app in the gallery

Boards with the prefix `Pf` SHALL be registered in `screens-src/zuiddrecht/apps/portfoliq.json` and carry the app id `portfoliq` in `screens.json` (`id: portfoliq/<Board>`), with their own gallery rows, while sharing `OpHeader`, `OpNav` and the runtime with the `Op*` boards.

#### Scenario: Separable in the index

- **WHEN** `screens.json` is read
- **THEN** every board whose file name starts with `Pf` SHALL have `app: portfoliq`, and no board whose name starts with `Op` SHALL

### Requirement: Shared parts are registered

A shared part that other boards import (`OpHeader`, `OpNav`, `OpTabs`, `OpWidgets`, `OpInsights`, `OpFilter`, `OpSort`) SHALL be registered in `apps/openproject.json`, so `build.py --only <part>` builds it and the gallery shows it under the shared parts row.

#### Scenario: Build a part on its own

- **WHEN** `build.py --only OpTabs` runs
- **THEN** it SHALL flatten `OpTabs` and not report an unknown board
