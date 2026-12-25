# La Frankendesk token sets

Two versions of the La Frankendesk style, side by side so they can be compared. The boards under `screens-src/frankendesk/` draw **v2**; the gallery picker offers both (`?ds=frankendesk` and `?ds=frankendesk-v1`, from `preview/screens/design-systems.json`).

| file | version | one line |
|---|---|---|
| `frankendesk-v2.css` | v2 "tricolore", 2 Dec 2026 | La Suite's current look with the French flag leading: bleu France for every action, rouge Marianne as the one accent, white surfaces, square corners, Public Sans |
| `frankendesk-v1.css` | v1 "violet", 1 Dec 2026 | La Suite's white-label Cunningham theme as thematiq carried it: one violet, Cunningham greys, 4 px corners, Inter |

The files are plain CSS custom properties (`--fd-*`), light on `:root` and dark under `:root[data-theme="dark"]`. They are the record of the design; thematiq's `css/tokens/frankendesk.css` is the set the apps run on and follows this record (lane FD2).

## v2: what it is

La Frankendesk is the joke of French La Suite stitched onto German openDesk, as the workplace of the Joint Office for Shared Workplaces, a fictional European body. v2 starts from La Suite numerique as it looks today (its `dsfr` Cunningham theme: white chrome with hairlines, a grey ground, flat cards, a 4 px grid) and lets the flag lead:

- **Bleu France `#000091`** is the one action and link colour: buttons, links, the active row's text and straight 2 px rail, the active pin's underline, focus-adjacent states. Hover `#1212ff`.
- **Rouge Marianne `#e1000f`** appears once per component at most: the band, the notification count, "today" or "over time" on a deadline. As text it is `#c9191e`.
- **White** is the surface; the page behind the cards is `#f6f6f6`.
- **The German accent, sparingly:** the emblem's two neck bolts are gold `#ffce00` with a black edge. Nothing else.
- **Motif, the tricolore seam:** a straight 4 px band in three equal parts, bleu France, the hairline grey (the page is the white), rouge Marianne. It opens every page at the top of the header, sits above the sign-in card and divides the foot of the sidebar. It replaces v1's dashed violet seam.
- **Geometry:** every corner square (buttons, fields, cards, panels, tiles). Tags and counters are pills, avatars round. Fields are a grey fill with a 2 px dark underline, no box. Bars and coloured edges are straight.
- **Type:** Public Sans, 400 for text, 500 for labels, navigation and button labels, 700 for headings and the active row. DSFR sizes on a 4 px grid: 12/20, 14/24, 16/24, 18/28, 20/32; headings 32/40, 24/32, 20/28, 18/24.
- **Focus:** one 2 px ring in `#0a76f6` with a 2 px gap, both schemes.
- **Elevation:** cards are flat with a `#dddddd` hairline; only the app menu, popovers and dialogs cast a shadow.
- **Dark:** grounds `#161616` / `#1e1e1e` / `#242424`, hairline `#3a3a3a`, text `#cecece`, titles white, muted `#929292`; bleu France becomes `#8585f6` (its DSFR dark tone), a blue button carries `#000091` text; rouge becomes `#f95c5e`.

## Contrast (WCAG 2.x)

| pair | ratio |
|---|---|
| white on bleu France `#000091` | 14.9 : 1 |
| bleu France on the ground `#f6f6f6` | 13.8 : 1 |
| bleu France on its soft tint `#e3e3fd` | 11.8 : 1 |
| white on rouge Marianne `#e1000f` (the count) | 5.0 : 1 |
| red text `#c9191e` on white / on the ground | 5.8 / 5.3 : 1 |
| text `#3a3a3a` on white | 11.4 : 1 |
| muted `#666666` on white / ground / field fill `#eeeeee` | 5.7 / 5.3 / 5.0 : 1 |
| status text (info, success, warning, error) on white | 5.8 : 1 each |
| dark: text `#cecece` on `#1e1e1e` | 10.6 : 1 |
| dark: muted `#929292` on `#1e1e1e` / `#161616` | 5.4 / 5.8 : 1 |
| dark: link `#8585f6` on `#1e1e1e` / `#161616` | 5.3 / 5.8 : 1 |
| dark: `#000091` on a `#8585f6` button | 4.7 : 1 |
| dark: rouge `#f95c5e` on `#1e1e1e` | 5.3 : 1 |

The hairline `#dddddd` on white (1.4 : 1) and `#3a3a3a` on `#1e1e1e` (1.5 : 1) are decorative edges; every control also has a 2 px underline or a filled ground, so no boundary a user needs relies on the hairline alone.

## Sources and licences

- **Colour values:** the French state palette as published in the open DSFR source, `github.com/GouvernementFR/dsfr` (`src/module/color/variable/_options.scss`, `_sets.scss`, `_static.scss`), Licence Ouverte / Etalab 2.0 with attribution. We take published values and general decisions (square corners, a 4 px grid, the focus colour, the field underline). We ship no DSFR code, components, icons or fonts. DSFR's terms reserve it as the State's identity marker; this set is an example style for a fictional body and does not present itself as a government site.
- **La Suite numerique:** `github.com/suitenumerique/ui-kit` and `cunningham` (MIT): the structure of the current `dsfr` theme (surface roles, hairline, cool neutrals, spacing scale, 48 px header rhythm) and the Europe open source illustration (`illustrations/SOURCE.md`).
- **Not used:** the Marianne typeface (its licence reserves it for the French state), the Marianne figure and the bloc-marque Republique Francaise, the La Suite logo, the Cunningham white-label violet of v1.
- **Typeface:** Public Sans, SIL Open Font License 1.1 (`github.com/uswds/public-sans`, Google Fonts). Chosen because it is the open typeface of a government design system, as Marianne is for France, a neutral grotesque of the same size and role, and because it tells v2 apart from v1's Inter. Weighed against Inter (v1, and Cunningham's own fallback) and Hanken Grotesk (La Suite's anct theme).
- **Logos:** `../logos/`, Conduction-made: the v1 stitched frames redrawn square in bleu and rouge, with the wordmark set in Public Sans SemiBold as outlines. The v1 files are kept as `v1-*.svg`.
