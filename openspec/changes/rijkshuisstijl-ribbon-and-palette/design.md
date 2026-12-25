# Design: the Rijkshuisstijl ribbon and palette

## The ribbon

rijksoverheid.nl (`.site-header--rijkshuisstijl`): `--emblem-width: 40px`, the logo image twice as
high, hanging from the very top; `header-logo.svg` is a 50 by 100 lintblauw rectangle with the lion in
white in its lower half; the organisation name is 12 px/14 px logo-blue beside the ribbon's lower
half; 20 px white under it. MijnOverheid hangs a 28 by 44 ribbon with the crest under it on white.
The boards' header is 72 px: an 80 px ribbon hangs 8 px past its foot into the page, which is what
the SignIn board already does at 54 by 150 and what thematiq does in Nextcloud (48 by 96 over a 50 px
bar; thematiq moves to 40 by 80 in its own change). 20 px in from the left is the content margin of
every board; the window edge is where the old bar was and why it read as a sidebar.

The generic rule in `screens.css` paints the ribbon as the header's `::before` for any board whose
header carries `data-sc-header="app"` and not `data-sc-lint`; the Rijkshuisstijl boards draw it
themselves in `Header.dc.html` with the same numbers, so both agree. The organisation name
(`[data-sc-org]`) takes the primary colour at 600 under the lint rule, as the site's logo text.

## The palette

A screens design system built on a thematiq set is derived, not typed. The script now reads what a
Nextcloud page reads: the generated light file, then the set's hand layer, light `:root` blocks only
(a selector that is exactly `:root`; `:root body[data-theme-dark]` and the `@media` dark block are the
dark scopes), with `var()` resolved so the hand layer may name a step of the set's ramp. The
`background-darker` token now feeds the chip, and the website roles fall back to the same tokens.

Four roles have no Nextcloud name. They sit in the system's `adjust` block with a value and a `why`,
and the script refuses an adjustment without both. The alternative, a token thematiq does not read,
would be dead vocabulary there.

## The literals

The boards carry literal colours; the build wraps every role literal in `var(--sc-<role>, <literal>)`
(`RIJKSHUISSTIJL_ROLES`). Thumbnails are screenshots of the flattened board without the theme, so the
literals are what the gallery shows; they move to the same steps as the derived vars: `#e8f0f8` to
`#dce3ea` (lintblauw 50, which also replaces the separate `primary-soft` role: one wash), `#e8e9ea` to
`#e2e8f0` (cool-grey-200), `#334155` to `#475569` (cool-grey-600; the body text role keeps cool-grey-700
through the adjustment). Headings `.r-h` and `.r-sect` go from 700 to 600.

## Verification

`python3 -m unittest discover -s scripts/screens -p 'test_*.py'` (one inherited failure in
test_aliases, on main before this change), `i18n.py check`, `board_fresh.py` for the twelve boards,
and the boards rendered in headless Chromium at 1440 px: `launchpad/LpToday?ds=rijkshuisstijl` and the
twelve Rijkshuisstijl boards, compared by eye against the sources above.
