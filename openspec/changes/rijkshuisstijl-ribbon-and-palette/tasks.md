# Tasks: the Rijkshuisstijl ribbon and palette

## 1. Spec
- [x] 1.1 Proposal, design and the screens-design-systems capability.

## 2. The ribbon
- [x] 2.1 `preview/screens/screens.css`: the lint rule draws the 40 by 80 ribbon at the content margin with the organisation name beside it.
- [x] 2.2 `screens-src/rijkshuisstijl/Header.dc.html`: the same ribbon, headings at 600.

## 3. The palette
- [x] 3.1 `scripts/screens/sc_from_thematiq.py`: the hand layer, light scopes only, `var()` resolution, the `adjust` block.
- [x] 3.2 `preview/screens/design-systems.json`: the rijkshuisstijl vars re-derived from thematiq (tokens + overrides), the four adjustments with their reasons.
- [x] 3.3 `scripts/screens/flatten.py` and the twelve boards: literals on the palette steps.
- [x] 3.4 `preview/screens/design-systems.html` and `preview/i18n.nl.json`: the ribbon and the greys described, three swatches added.

## 4. Build and checks
- [x] 4.1 Rebuild the twelve boards with thumbnails; `board_fresh.py` for each.
- [x] 4.2 unittest, `i18n.py check`, the boards rendered and compared against rijksoverheid.nl, MijnOverheid and MijnBureau.
- [ ] 4.3 Redeploy identity.conduction.nl (coordinator).
