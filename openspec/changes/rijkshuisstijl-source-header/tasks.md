# Tasks: the Rijkshuisstijl header and boards on the source

## 1. Spec
- [x] 1.1 Proposal, design and the screens-design-systems delta.

## 2. The header and the shared classes
- [x] 2.1 `screens-src/rijkshuisstijl/Header.dc.html`: the source's page header (logo, navigation bar, separator) and the shared classes on the source's values.
- [x] 2.2 `preview/screens/screens.css`: the generic lint rule at 48 by 96 with the caption at 0.9rem.

## 3. The boards
- [x] 3.1 Sidebar, SignIn, SignInDark, AppMenu on the source's side-nav, logo, fields, buttons and dark ramps.
- [x] 3.2 The eight boards that import the header: sizes, colours, plain cards, the taller header.
- [x] 3.3 `canvas.json` heights.
- [x] 3.4 Every rectangle square: the boards' 4 px and 2 px corners at 0, `"shape": "square"` on the system, the roles re-derived at 0px (brand decision of 2 December 2026).

## 4. The palette and the gallery
- [x] 4.1 `design-systems.json` re-derived from thematiq#2655; `flatten.py` roles.
- [x] 4.2 `design-systems.html` and `i18n.nl.json`.

## 5. Build and checks
- [x] 5.1 The twelve boards rebuilt with thumbnails, `board_fresh.py` fresh.
- [x] 5.2 unittest, `i18n.py extract/index/check`, the boards rendered against the Storybook rules.
- [ ] 5.3 Redeploy identity.conduction.nl (coordinator).
