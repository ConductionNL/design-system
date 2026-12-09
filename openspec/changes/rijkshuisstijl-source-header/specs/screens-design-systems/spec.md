## MODIFIED Requirements

### Requirement: The Lint Header Hangs The Rijksoverheid Ribbon
For a design system with `headerStyle: "lint"`, a board's app header MUST show the NL Design System
Rijkshuisstijl logo: a lint in the primary colour 48 px wide and 96 px high hanging from the top edge
with the white emblem at its foot and white around it, and the organisation name as its caption beside
its lower half, 0.9rem semi-bold in the primary colour. On a board of another set the lint hangs at the
content margin (20 px in) past the bar's foot. The Rijkshuisstijl boards MUST draw the source's page
header themselves: the logo centred in the page section, a 48 px navigation bar under it with the
pinned apps as links (20 px in the primary colour, the current page bold with a 4 px line) and a 2 px
separator.

#### Scenario: A Zuiddrecht board in the Rijkshuisstijl
- GIVEN `boards/LpToday.html?ds=rijkshuisstijl`
- WHEN the page renders
- THEN the header's lint MUST measure 48 by 96 px at 20 px from the left, over a white header
- AND the header's own logo image MUST be hidden

#### Scenario: The Rijkshuisstijl header board
- GIVEN `boards/rijkshuisstijl-Header.html`
- WHEN the page renders
- THEN `.r-lint` MUST measure 48 by 96 px with its centre at the page's centre, the caption beside its lower half
- AND the navigation bar MUST be 48 px high with the open app bold and underlined by 4 px
- AND the header MUST be 170 px high

### Requirement: The Rijkshuisstijl Example Uses Palette Steps Only
Every colour literal in `screens-src/rijkshuisstijl` that the build maps to a role, and every value in
the system's `vars`, MUST be a step of the Rijkshuisstijl palette: lintblauw, donkerblauw, hemelblauw,
rood, groen, donkergeel and the cool-grey ramp, as the NL Design System source gives each role.

#### Scenario: The wash, the chip, the secondary text and a field's edge
- GIVEN the twelve boards and `design-systems.json`
- WHEN their colours are listed
- THEN the primary wash MUST be `#dce3ea`, the chip ground `#f1f5f9`, the secondary text `#334155`, lines `#cbd5e1`, a field's edge `#154273`
- AND `#e8f0f8`, `#e8e9ea` and `#475569` MUST NOT occur
