---
kind: code
---

## Why

Ruben, 2 December 2026, after the ribbon-and-palette change: "These designs don't look like the
Rijkshuisstijl from NL Design System. We should NOT have the Rijks logo in a blue bar any more; the
Rijkshuisstijl does NOT use rounded corners. Do more research into the branding of the Rijksoverheid
and copy it very closely." The source of truth is `github.com/nl-design-system/rijkshuisstijl-community`
(design-tokens 18.1.1, components-css 19.0.0, Storybook). Read against it, the example set differed in
the header, the sizes and three colours:

1. The header hung a 40 by 80 ribbon at the content margin inside a 72 px top bar, with the
   organisation at 12 px beside it. The source's Logo component is the lint itself: a 3rem by 6rem
   (48 by 96 px) strip in lintblauw, centred in the page section, hanging from the top edge with the
   emblem in white at its foot and the caption (0.9rem, semi-bold, lintblauw) beside its lower half;
   under it a 48 px navigation bar (items 20 px in lintblauw, the current page bold with a 4 px line)
   and a 2 px separator in lintblauw 300. Nothing sits in a bar.
2. The boards set body text at 15 px, buttons at 40 px with 15 px labels, headings at 600 and a
   field's edge in cool-grey-500 at 2 px. The source's smallest text is 16 px, body and controls are
   20 px, buttons 48 px bold at 4 px, headings 700 in lintblauw, a text field's edge lintblauw 500 at
   4 px, cards 1 px cool-grey-300 at 4 px with no coloured top line, table headers bold with a 2 px
   rule, and secondary text cool-grey-700.
3. The dark sign-in used values derived from the light file; the source swaps every ramp for its
   dark twin (ground `#000000`, text `#d2def9`, lint and primary `#6492c9`, links `#4597cd`).

## What changes

- **The header.** `screens-src/rijkshuisstijl/Header.dc.html` is the source's page header: the Logo
  (centred 48 by 96 lint, caption beside its lower half), the navigation bar (apps button, the pinned
  apps as nav-bar links, the create button, the search field with a lintblauw edge, bell, contacts,
  account) and the separator; 170 px high. The generic lint rule in `screens.css` (any set with
  `headerStyle: "lint"`) grows to the source's 48 by 96 with the caption at 0.9rem for boards of
  other sets, which keep their 68 px bar.
- **The shared classes** in the header's helmet carry the source's button, chip, tab, table and card
  values; `Sidebar.dc.html` is the source's side-nav (links donkerblauw at 20 px, the current entry
  bold in the ink, no wash); `SignIn.dc.html` and `SignInDark.dc.html` hang the source's logo and use
  its field, button and dark values; `AppMenu.dc.html` opens under the apps button of the new bar.
  Every board's literals move to the source's sizes (14, 16, 20, 24 px) and colours (secondary text
  cool-grey-700, fields lintblauw).
- **The palette** is re-derived from thematiq#2655 by `sc_from_thematiq.py`: `--sc-work-muted` and
  `--sc-site-muted` cool-grey-700 `#334155`, `--sc-work-field` lintblauw `#154273`; `flatten.py`'s
  role table follows (`#334155` is the muted role, `#475569` leaves the boards).
- **The gallery text** (`design-systems.html`, `i18n.nl.json`) describes the logo, the bar, the
  source version and the square corners; the secondary-text swatch moves to cool-grey-700.
- The twelve boards are rebuilt with thumbnails and their English catalogues refreshed. kvk,
  zuiddrecht, frankendesk and every other set are untouched.

## Decisions to confirm

- **Corners.** Square everywhere, decided 2 December 2026: the Rijkshuisstijl does not use rounded
  corners, as live rijksoverheid.nl draws it (`--rounded-1..9: 0px`). The community tokens' 4 px on
  buttons, fields, cards and alerts and 2 px on badges are not used; the system carries
  `"shape": "square"` and `--sc-radius` 0px from thematiq's override layer, and the boards' own
  rectangles are written at 0. Circles (avatars, dots, number badges) keep their shape.
- **Sizes.** The source's body and control text is 20 px and its smallest text token 16 px; the
  boards use those (20 px for nav links, buttons, fields and body copy, 16 px for list and table text,
  14 px, the fluid minimum of the small step and the logo caption's size, for captions). A denser
  workplace scale is not in the source: its information-dense theme differs only in an icon inset.
- **The logo stand-in.** The source ships no Rijkslogo and shows a map icon on white in its Storybook;
  the boards keep the crown mark of our own in the lint.
- **The generic lint rule** for boards of other sets keeps the lint at the content margin: those
  boards have a 68 px bar and cannot take the source's full page header.

## Out of scope

- A Rijkslogo or the Rijksoverheid fonts: reserved for the central government.
- The thematiq side (css/token-overrides/rijkshuisstijl.css): thematiq#2655.
