## ADDED Requirements

### Requirement: A Derived Design System Reads The Set As A Nextcloud Page Does
`scripts/screens/sc_from_thematiq.py` MUST read the thematiq set's generated light file and then the
set's hand layer `css/token-overrides/<set>.css` when it exists, light `:root` blocks only, MUST
resolve `var()` references against everything read, and MUST write the result into the system's
`vars`. A role listed in the system's `adjust` block MUST take that value after the mapping, and the
script MUST refuse an adjustment that has no `why`.

#### Scenario: The hand layer wins
- GIVEN thematiq's `css/tokens/rijkshuisstijl.css` declares `--nldesign-color-border: #154273`
- AND `css/token-overrides/rijkshuisstijl.css` declares `--nldesign-color-border: var(--rijkshuisstijl-color-cool-grey-300)`
- WHEN the script runs for `rijkshuisstijl`
- THEN `--sc-work-line` and `--sc-site-border` MUST be `#cbd5e1`

#### Scenario: A dark scope is not read
- GIVEN the hand layer carries a `@media (prefers-color-scheme: dark)` block and a `:root body[data-theme-dark]` block
- WHEN the script runs
- THEN no value from either MUST reach the light vars

#### Scenario: An adjustment is on record
- GIVEN the system's `adjust` names `--sc-work-text` with a value and a reason
- WHEN the script runs
- THEN `--sc-work-text` MUST be that value and the block MUST stay in the file

### Requirement: The Lint Header Hangs The Rijksoverheid Ribbon
For a design system with `headerStyle: "lint"`, a board's app header MUST show a ribbon in the
primary colour 40 px wide and 80 px high, 20 px in from the left edge, hanging from the top edge past
the header's foot, with the white emblem in its lower half, and the organisation name beside it in
the primary colour. The Rijkshuisstijl boards MUST draw the same ribbon themselves.

#### Scenario: A Zuiddrecht board in the Rijkshuisstijl
- GIVEN `boards/LpToday.html?ds=rijkshuisstijl`
- WHEN the page renders
- THEN the header's ribbon MUST measure 40 by 80 px at 20 px from the left, over a white header
- AND the header's own logo image MUST be hidden

#### Scenario: The Rijkshuisstijl header board
- GIVEN `boards/rijkshuisstijl-Header.html`
- WHEN the page renders
- THEN `.r-lint` MUST measure 40 by 80 px at 20 px from the left, and the text MUST start 76 px in

### Requirement: The Rijkshuisstijl Example Uses Palette Steps Only
Every colour literal in `screens-src/rijkshuisstijl` that the build maps to a role, and every value in
the system's `vars`, MUST be a step of the Rijkshuisstijl palette: lintblauw, donkerblauw, hemelblauw,
rood, groen, donkergeel and the cool-grey ramp.

#### Scenario: The wash, the chip and the secondary text
- GIVEN the twelve boards and `design-systems.json`
- WHEN their colours are listed
- THEN the primary wash MUST be `#dce3ea`, the chip `#e2e8f0`, the secondary text `#475569`, the body text `#334155`, lines `#cbd5e1`
- AND `#e8f0f8`, `#e8e9ea` and `#334155`-as-secondary MUST NOT occur
