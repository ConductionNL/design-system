## Context

The Rijkshuisstijl example set (screens-src/rijkshuisstijl, 12 boards) and the `rijkshuisstijl`
screens design system are the boards' side of thematiq's `rijkshuisstijl` token set. The source for
both is now the NL Design System Rijkshuisstijl Community: its design tokens (18.1.1) and its
components (19.0.0), read on 2 December 2026 and recorded in log/RHZ.md on the kvk-demo/state branch.

## Decisions

- **The header is the source's page header, not a top bar.** Logo (lint 48 by 96, centred, caption
  beside its lower half), navigation bar (48 px, items 20 px lintblauw, current bold with a 4 px
  line, hover wash lintblauw 50), separator (2 px lintblauw 300). The workplace controls (apps button,
  create button, search, bell, contacts, account) are nav-bar items at the start and the end of the
  bar, as the Storybook's SharedHeader puts its links. The header is 170 px high; every board that
  imports it grows by 76 px.
- **One shared class set.** The helmet of `Header.dc.html` carries `.r-btn` (48 px, 20 px bold, 4 px,
  primary / secondary / subtle), `.r-chip` (cool-grey-100, 2 px, 600), `.r-tab` (48 px, 20 px, 4 px
  line), `.r-th` / `.r-td` (16 px, 2 px and 1 px cool-grey-300 rules), `.r-card` (1 px cool-grey-300,
  4 px), `.r-h` / `.r-sect` (700, lintblauw); the boards' inline literals follow the same values.
- **Literals stay literals.** The boards are drawn with the palette values, and `flatten.py` maps them
  to `--sc-*` roles; the roles are derived from thematiq's set by `sc_from_thematiq.py`, so a board
  in another design system keeps working.
- **The dark sign-in uses the source's dark ramps** (`.rhc-theme--dark-mode`): ground `#000000`,
  text `#d2def9`, lint and primary `#6492c9` with the emblem in dark wit (black, via `filter:
  brightness(0)` on the white emblem), links `#4597cd`, hairlines `#272f38`, secondary `#9fafc7`.

## Verification

- `python3 scripts/screens/build.py --only rijkshuisstijl-<Board>` for the twelve boards;
  `board_fresh.py` fresh for each; the boards rendered at 1440 px and compared with the Storybook
  rules (logo, navigation bar, button, textbox, card, side-nav, table).
- `python3 -m unittest discover -s scripts/screens -p 'test_*.py'`: 38 of 39, `test_aliases`
  inherited from main.
- `i18n.py extract --app rijkshuisstijl`, `i18n.py index`, `i18n.py check`: 0 errors.
- `sc_from_thematiq.py rijkshuisstijl` against thematiq#2655 reproduces `design-systems.json`.
