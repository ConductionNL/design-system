## REMOVED Requirements

### Requirement: The Lint Header Hangs The Rijksoverheid Ribbon
**Reason**: brand decision 2 December 2026 16:20: no blue lint or ribbon anywhere in the rijkshuisstijl set.
**Migration**: headerStyle `lint` becomes `caption` (below); the boards draw the logo at the left without a strip.

## ADDED Requirements

### Requirement: The Caption Header Shows The Logo At The Left
For a design system with `headerStyle: "caption"`, a board's app header MUST show the set's logo image
at the left of the header row with the organisation name beside it as the logo's caption, 0.9rem
semi-bold in the primary colour, and MUST NOT paint a coloured strip behind, beside or under the logo.
The Rijkshuisstijl boards MUST draw the page header themselves: the `nederland-map` icon of the
Rijkshuisstijl Community (40 by 48 px, lintblauw on white) at the left, the organisation and the app
name beside it, a 48 px navigation bar under it with the pinned apps as links (20 px in the primary
colour, the current page bold with a 4 px line) and a 2 px separator; 122 px in all.

#### Scenario: A Zuiddrecht board in the Rijkshuisstijl
- GIVEN `boards/LpToday.html?ds=rijkshuisstijl`
- WHEN the page renders
- THEN the header MUST show the map icon as its logo image at the left, over a white header, with no coloured strip
- AND the organisation line MUST be 14.4 px semi-bold in the primary colour

#### Scenario: The Rijkshuisstijl header board
- GIVEN `boards/rijkshuisstijl-Header.html`
- WHEN the page renders
- THEN no element MUST have a lintblauw background other than buttons and badges
- AND the logo image MUST stand at the left of the logo row with the caption beside it
- AND the header MUST be 122 px high

### Requirement: The App Menu Button Is Zuiddrecht's
The Rijkshuisstijl header MUST draw the button for all apps as the zuiddrecht set draws it in
`screens-src/zuiddrecht/DqHeader.dc.html`: in the logo row, right of the logo after a 1 px hairline of
28 px, a 40 by 40 px plate on the light grey ground (cool-grey 100) with the 20 px grid icon in the ink
colour, no border; the hover and the open state darken the plate one step (cool-grey 200). The corners
stay square, the set's rule. The navigation row MUST NOT carry a second apps button.

#### Scenario: The button on the header board
- GIVEN `boards/rijkshuisstijl-Header.html`
- WHEN the logo row is read from the left
- THEN the map, the caption, a hairline and the 40 px apps button follow in that order
- AND the navigation row starts with the first pinned app

### Requirement: Only The Login Screens Hang The Lint
Brand decision 2 December 2026 17:35 ("the blue bar was fine on the login screen"): `SignIn` and
`SignInDark` MUST hang the lint of the source's Logo component above the form, 48 by 96 px in
lintblauw 500 (dark: dark lintblauw 500) hanging from the top edge of the column, the `nederland-map`
icon in wit (dark: dark wit) at its foot and the caption beside its lower half, square. No other board
of the set MAY hang it. In thematiq the three lint tokens of the set's override layer MUST apply inside
`body#body-login` and `body.guest` only.

#### Scenario: The login boards
- GIVEN `boards/rijkshuisstijl-SignIn.html` and `boards/rijkshuisstijl-SignInDark.html`
- WHEN the page renders
- THEN a 48 by 96 px lintblauw ribbon MUST stand at the top of the form column with the map at its foot
- AND the Header board MUST NOT show one

### Requirement: The Rijkshuisstijl Logo Is The Community's Map Icon
The logo files of the rijkshuisstijl set under `screens-src/rijkshuisstijl/logos/nederland-map*.svg`
MUST carry the `nederland-map` icon of nl-design-system/rijkshuisstijl-community
(`packages/components-react/icon-react`, EUPL-1.2, not `proprietary/`) and MUST say so, and the system's
five logo roles in `design-systems.json` MUST point at them. No board of the lane's twelve MAY show the
crown stand-in or the Rijkslogo.

#### Scenario: The logo roles
- GIVEN `design-systems.json`
- WHEN the rijkshuisstijl system's `logos` are read
- THEN every path MUST name a `nederland-map` file

### Requirement: Snel Naar Follows The Hero On LpToday
On `rijkshuisstijl/LpToday` the Snel naar quick-link row MUST stand directly under the hero's four
count tiles, before the Vandaag eerst, Mijn nota's in de route and Agenda row.

#### Scenario: Order of the sections
- GIVEN `boards/rijkshuisstijl-LpToday.html`
- WHEN the main column is read top to bottom
- THEN the Snel naar heading MUST come before the Vandaag eerst heading
