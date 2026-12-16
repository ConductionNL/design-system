# Conduction token set

The boards under `screens-src/conduction/` draw Conduction's own house style. Every value comes from the brand kit in this repo: `tokens.css` (theme-conduction-2026) and `brand/tokens.json`. Nothing is invented; where the kit offers two steps, the choice and its reason are below. `conduction.css` is the record of the roles as plain custom properties; `preview/screens/design-systems.json` (`systems.conduction`) is what the gallery loads, and `scripts/screens/flatten.py` (`CONDUCTION_ROLES`) maps the drawn literals to the `--sc-*` roles so the boards follow `?ds=` like every other set.

## The choices and their kit basis

| role | value | kit token | used for |
|---|---|---|---|
| primary | `#21468b` | `--c-blue-cobalt` / cobalt-500 | buttons, links, headings on white, the header and hero ground |
| primary-deep | `#1b3a75` | cobalt-600 (`--conduction-color-primary-dark`) | hover, the hex mesh on a cobalt surface, the app hexes in the hero ring |
| primary-light | `#dce3f0` | cobalt-100 (`--conduction-color-surface-sunken`) | the selected row, the open app, a hex avatar, a soft chip. Was cobalt-50, which also carries the page ground; cobalt-100 keeps the selection visible on that ground (cobalt on it 7.0:1) |
| accent | `#c64e0b` | coral-600 (`--conduction-color-text-accent`) | the one orange per component: orange text, the New button and primary CTA on a cobalt surface, the open app's hex |
| accent-deep | `#833307` | coral-700 (`--conduction-color-status-warning-ink`) | orange as ink on the warning tint, hover of an orange button |
| highlight | `#f36c21` | `--c-orange-knvb` (`--conduction-color-focus-ring`) | the hex bullet and the focus ring. A fill only: 3.0:1 on white, never text |
| work-ink / site-ink | `#0a172f` | cobalt-900 (`--conduction-color-text-strong`, `--conduction-color-background-dark`) | titles, the footer ground |
| work-text | `#152d5c` | cobalt-700 (`--conduction-color-text-body`) | body text |
| work-muted / site-muted | `#4d69a4` | cobalt-400 (`--conduction-color-text-muted`) | secondary text and mono eyebrows |
| work-line / site-border / work-chip | `#dce3f0` | cobalt-100 | hairlines, card edges, table rules. The boards draw the line in cobalt-200 `#b6c2dd` so the flattener can tell it from primary-light; the system renders cobalt-100, as the kit's cards do |
| work-ground / site-ground / work-soft | `#eef2f8` | cobalt-50 (`--conduction-color-surface-subtle`) | the workspace page ground, a tinted card on a white site page |
| work-field | `#8095bd` | cobalt-300 (`--conduction-color-border-default`) | a field's edge. Was cobalt-400; cobalt-300 is the step the kit names for a control boundary, the lightest that clears 3:1 |
| link | `#21468b` | cobalt-500 (`--conduction-color-link-default`) | links; hover is coral-600 |
| radius / radius-lg | 6 px / 10 px | `--radius-md` / `--radius-lg` | controls / cards and panels |
| font | Figtree, IBM Plex Mono | `typography.css` | text / eyebrows, labels, key figures (uppercase via CSS, 0.08 em) |

Status colours stay literal on every board, because they are meaning, not brand: success forest-500 `#3d7c3a` with ink `#2c5a2a` on tint `#eef7ee`; warning coral-600 with ink coral-700 on tint `#fff3ea`; error vermilion `#ae1c28` with ink `#8d1720` on tint `#fce8ea`; info cobalt. Two third-party fills stay literal too: Nextcloud blue `#0082c9` and Common Ground yellow `#f6ad00`, each only as the hex behind that brand's own mark (cobalt-900 ink on the yellow).

## The hex motif

- Pointy-top only, never rotated: `clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)`, height = width / 0.866 (12x14, 28x32, 36x41, 48x55, 56x64, 128x148, 200x231).
- A hex background is a mesh of `<polygon>` outlines in an SVG `<pattern>` (vertex radius R, tile `1.732R x 3R`, the kit's `honeycomb-mesh` geometry), cobalt-600 strokes on cobalt, cobalt-100 strokes on white, with two or three solid hexes dropped in the mesh. No gradients, no rgba.
- One orange per component. On a cobalt surface the icon hex and the primary CTA go orange together (the kit's DetailHero rule). Partner and client logos sit on white hexes; the brand-anchor centre hex is the one solid-fill exception.
- A coloured side rail is a straight 3 px `inset` shadow with square ends; the carrier drops the radius on that side.

## Contrast (WCAG 2.x), measured

| pair | ratio |
|---|---|
| white on cobalt `#21468b` | 9.08 : 1 |
| white on cobalt-600 `#1b3a75` | 11.0 : 1 |
| white on coral-600 `#c64e0b` (orange button, open app hex) | 4.67 : 1 |
| cobalt-900 `#0a172f` on white / on cobalt-50 | 17.85 / 15.89 : 1 |
| cobalt-700 `#152d5c` on white / on cobalt-50 / on cobalt-100 | 13.45 / 11.97 / 10.43 : 1 |
| cobalt-400 `#4d69a4` on white / on cobalt-50 | 5.42 / 4.83 : 1 |
| cobalt on cobalt-100 (selected row) / on cobalt-50 | 7.04 / 8.08 : 1 |
| cobalt-600 on cobalt-100 (hex avatar initials) | 8.53 : 1 |
| coral-600 `#c64e0b` on white (orange text) | 4.67 : 1 |
| coral-700 `#833307` on coral-50 `#fff3ea` (warning) | 7.89 : 1 |
| forest-700 `#2c5a2a` on forest-50 `#eef7ee` (success) | 7.37 : 1 |
| red-700 `#8d1720` on red-50 `#fce8ea` (error) | 7.85 : 1 |
| white on forest-500 / on vermilion | 5.07 / 7.01 : 1 |
| cobalt-100 `#dce3f0` on cobalt (header org line, hero lede) | 7.04 : 1 |
| cobalt-200 `#b6c2dd` on cobalt-900 (footer legal line) | 9.99 : 1 |
| cobalt-300 `#8095bd` on cobalt-900 (footer column eyebrow) | 5.91 : 1 |
| cobalt-300 field edge on white (UI, 3:1) | 3.02 : 1 |
| KNVB `#f36c21` hex bullet on white / on cobalt (shape, 3:1) | 3.01 / 3.02 : 1 |
| focus ring: KNVB ring plus cobalt-900 halo, worst case on the orange button | 5.93 : 1 |

The portal and internal boards (lane B) add no colour; the pairs they lean on are above, plus two shapes: the day block of the availability strip (forest-500 on white, 4.4 : 1; coral-600 for the one bad day) and the disabled app tile's icon (cobalt-400 on cobalt-100, 4.21 : 1, a shape at 3 : 1; its label is cobalt-400 on white, 5.42 : 1).

`TodayFirst` (the dashboard hero, 12 Dec 2026) adds no colour either. Its pairs are above: white and cobalt-100 on cobalt (9.08 and 7.04 : 1) for the greeting and the summary, white on coral-600 for the primary button and the urgent hex number (4.67 : 1, bold 12 px), white on cobalt for the other hex numbers (9.08 : 1), cobalt-600 on cobalt-100 for a low one (8.53 : 1), cobalt-900 and cobalt-400 on the white card (17.85 and 5.42 : 1), the ghost button's white edge on cobalt (9.08 : 1) and the KNVB hex bullet on cobalt (3.02 : 1, a shape).

The credential boards (`CnKq*`, `PtCredential*`, 12 Dec 2026) add no colour either. Two keepiq type hexes are shapes next to a label: API key `#4a3f8f` and password `#1d5e66`. The reveal banner is cobalt-900 with cobalt-100 text, and the countdown bar is coral-600 on cobalt-100. Measured:

| pair | ratio |
|---|---|
| API key type hex, shape: `#4a3f8f` on `#ffffff` | 8.75 : 1 |
| password type hex, shape: `#1d5e66` on `#ffffff` | 7.38 : 1 |
| reveal banner text on cobalt-900: `#dce3f0` on `#0a172f` | 13.85 : 1 |
| reveal banner title: `#ffffff` on `#0a172f` | 17.85 : 1 |
| countdown bar on cobalt-100, shape: `#c64e0b` on `#dce3f0` | 3.62 : 1 |
| ready-row rail on cobalt-50, shape: `#c64e0b` on `#eef2f8` | 4.16 : 1 |
| eye hex in the banner: `#ffffff` on `#c64e0b` | 4.67 : 1 |
| muted text on the ready row: `#4d69a4` on `#eef2f8` | 4.83 : 1 |

The notifications panel (`Notifications`, 13 Dec 2026) adds no colour. Its unread marker is coral-600, not the KNVB bullet, because the marker also sits on the cobalt-50 "voor jou" row and the cobalt-100 hover row, where KNVB orange reaches only 2.68 : 1. Measured:

| pair | ratio |
|---|---|
| unread hex, shape: `#c64e0b` on `#ffffff` / on cobalt-50 `#eef2f8` / on cobalt-100 `#dce3f0` | 4.67 / 4.16 / 3.62 : 1 |
| KNVB `#f36c21` on cobalt-50, rejected for the marker | 2.68 : 1 |
| title on the hover row: `#0a172f` on `#dce3f0` | 13.85 : 1 |
| meta and time on the hover row: `#152d5c` on `#dce3f0` (cobalt-400 would be 4.21) | 10.43 : 1 |
| meta on the "voor jou" row: `#4d69a4` on `#eef2f8` | 4.83 : 1 |
| rail, shape: `#21468b` on `#eef2f8` / on `#dce3f0` | 8.08 / 7.04 : 1 |
| quote bar, shape: `#4d69a4` on `#ffffff` / on `#eef2f8` / on `#dce3f0` | 5.42 / 4.83 / 4.21 : 1 |
| count in the selected chip: `#dce3f0` on `#21468b` | 7.04 : 1 |
| chip edge, shape: `#8095bd` on `#ffffff` | 3.02 : 1 |
| the pressed bell: `#ffffff` on cobalt-600 `#1b3a75` | 11.0 : 1 |
| the hex counter on the bell: `#21468b` on `#ffffff` | 9.08 : 1 |

The workplace sign-in (`SignIn`, 13 Dec 2026) adds one pair: red-700 `#8d1720` on white for the field hint and the 2 px edge of an invalid field. The rest is above: white on cobalt-600 for the app hex labels in the ring, cobalt on white for the sign-in button's label and the emblem hex, cobalt-100 on cobalt for the eyebrow and lede, red-700 on red-50 for the error banner. Measured:

| pair | ratio |
|---|---|
| red-700 `#8d1720` on white (field hint, invalid edge) | 9.23 : 1 |
| white on cobalt-600 `#1b3a75` (app hex label, 11 px bold) | 11.0 : 1 |
| red-700 on red-50 `#fce8ea` (error banner) | 7.85 : 1 |
| cobalt-400 `#4d69a4` on white (eyebrow, footer line) | 5.42 : 1 |

The dialog (`Dialog`, block 15 of `Components`, 13 Dec 2026; hex close button 14 Dec 2026) adds no colour. Its backdrop is cobalt-900 as a layer at `opacity: 0.6`, never an rgba fill. The close button is a hex with a hex focus ring of two bands: cobalt-900 against the hex, KNVB orange outside it. The cobalt-900 band is the one that clears 3 : 1 on every ground; the orange band is the brand mark and clears it on white and against the inner band. Measured:

| pair | ratio |
|---|---|
| close cross `#152d5c` on white (rest) | 13.45 : 1 |
| close cross `#21468b` on cobalt-50 (hover) / on cobalt-100 (active) | 8.08 / 7.04 : 1 |
| close cross `#8095bd` on white (disabled, a shape) | 3.02 : 1 |
| focus halo band cobalt-900 `#0a172f` on white / on cobalt-50 / on the dimmed ground `#656f7f` (UI, 3:1) | 17.85 / 15.89 / 3.51 : 1 |
| focus ring band KNVB `#f36c21` on white (UI, 3:1) / against the cobalt-900 band | 3.01 / 5.93 : 1 |
| focus ring band KNVB `#f36c21` on cobalt-50 (the inner band carries the 3:1 here) | 2.68 : 1 |
| white card on the dimmed ground over cobalt-50 `#656f7f` / over white `#6c7482` (UI, 3:1) | 5.08 / 4.71 : 1 |
| subtitle `#4d69a4` on white | 5.42 : 1 |
| founder hex initials: cobalt-600 on cobalt-100 | 8.53 : 1 |

The widget Omgevingen met storing on `LpToday` (14 Dec 2026) adds no colour. Its status chips use the status pairs above, the coral dot by the label and the green check hex are shapes. Measured:

| pair | ratio |
|---|---|
| red-700 `#8d1720` on red-50 `#fce8ea` (chip Storing) | 7.85 : 1 |
| coral-700 `#833307` on coral-50 `#fff3ea` (chip Waarschuwing) | 7.89 : 1 |
| vermilion `#ae1c28` dot on red-50, shape | 5.96 : 1 |
| coral-600 `#c64e0b` dot on white / on coral-50, shape | 4.67 / 4.28 : 1 |
| white check on forest-500 `#3d7c3a`, shape | 5.07 : 1 |
| cobalt-400 `#4d69a4` on white (host, since) | 5.42 : 1 |

The link handover (`CnKqShareMail`, `CnKqLink*`, `CnKqShare*`, block 17 of `Components`, 14 Dec 2026) adds no colour. The public band is cobalt with the header's mesh; the passphrase field, the error, the countdown banner and the status chain reuse the pairs above. New combinations, measured:

| pair | ratio |
|---|---|
| passphrase in mono: `#0a172f` on white / placeholder `#4d69a4` on white | 17.85 / 5.42 : 1 |
| error line red-700 `#8d1720` on white; invalid edge `#ae1c28` on white (shape) | 9.23 / 7.01 : 1 |
| band label cobalt-100 `#dce3f0` on cobalt; white ghost button edge on cobalt (shape) | 7.04 / 9.08 : 1 |
| the lock hex in the band: white on cobalt (shape) | 9.08 : 1 |
| verified sender forest-700 `#2c5a2a` on white; forest hex on white / on cobalt-50 (shape) | 8.07; 5.07 / 4.51 : 1 |
| selected inbox row: `#0a172f` and `#152d5c` on cobalt-100 | 13.85 / 10.43 : 1 |
| sent banner: forest-700 on forest-50 `#eef7ee`; the passphrase `#0a172f` on forest-50; forest edge on forest-50 (shape) | 7.37 / 16.30 / 4.63 : 1 |
| the green button Gebeld: white on forest-500 | 5.07 : 1 |
| revoke as a tertiary button: red-700 on white, hover on red-50 | 9.23 / 7.85 : 1 |
| status chain, later step: cobalt-600 on cobalt-100 (hex), cobalt-400 label on white | 8.53 / 5.42 : 1 |
| link gone hex: white on cobalt-900; the orange last log line as a hex on cobalt-50 (shape) | 17.85 / 4.16 : 1 |
| mail: cobalt link on white, cobalt-700 mono on the cobalt-50 card, cobalt-200 on the cobalt-900 foot | 9.08 / 11.97 / 9.99 : 1 |

The commercial dashboard (`LpCommercial`, `LpCommercialPhone`, 14 Dec 2026) adds no colour. Its charts draw one measure in the cobalt ramp, the way the dataviz method asks for a part-to-whole: paid or invoiced in cobalt, the open or weighted part in cobalt-300, last year and the target as a 2 px cobalt-900 line with white-ringed markers. The ramp fails the categorical lightness band on purpose (the brand has one hue), so identity never rests on colour alone: every chart carries a legend, direct end labels, a table view and an aria caption with the numbers. The one orange is the hex bullet of each card title; the coral chips and dots are status (overdue), not series. A bar track is white with a cobalt-200 hairline, because cobalt-300 on cobalt-50 (2.69 : 1) and on cobalt-100 (2.34 : 1) both fail the 3 : 1 for a shape. Measured:

| pair | ratio |
|---|---|
| paid column, weighted part, meter: cobalt `#21468b` on white (shape) | 9.08 : 1 |
| open column, value bar, weighted segment: cobalt-300 `#8095bd` on white (shape) | 3.02 : 1 |
| the weighted part against the value bar: `#21468b` on `#8095bd` (shape) | 3.00 : 1 |
| 2025 line, target line, meter goal mark: cobalt-900 `#0a172f` on white / on the cobalt-50 future band | 17.85 / 15.89 : 1 |
| axis ticks and month labels `#4d69a4` on white; verwacht vanaf hier on cobalt-50 | 5.42 / 4.83 : 1 |
| direct value labels `#0a172f` on white / on cobalt-50 | 17.85 / 15.89 : 1 |
| delta text: forest-700 `#2c5a2a`, coral-700 `#833307`, cobalt-600 `#1b3a75` on white | 8.07 / 8.60 / 11.0 : 1 |
| period control: cobalt-100 `#dce3f0` label on cobalt-600; pressed label cobalt on white | 8.53 / 9.08 : 1 |
| stage chip text `#152d5c` and owner initials `#1b3a75` on cobalt-100 | 10.43 / 8.53 : 1 |
| won hex: white check on forest-500; lost hex: white cross on cobalt-300 (shape) | 5.07 / 3.02 : 1 |
| overdue chips: red-700 on red-50, coral-700 on coral-50 (as above) | 7.85 / 7.89 : 1 |
| loading bones: cobalt-100 on white, decoration under `aria-busy`, not a control | 1.27 : 1 |

The cobalt-100 hairline of a card on cobalt-50 measures 1.59 : 1; it is decoration the kit already uses on every portal card, not a control boundary, and every control keeps its cobalt-300 edge (3.02 : 1).

Two pairs that fail and are therefore not drawn: coral-600 text on cobalt-50 (4.16 : 1, orange text sits on white only; on a tint it is coral-700) and cobalt-400 on cobalt-100 (4.21 : 1, muted text never sits on the selected row).

The setup wizard (`CnSetup*`, 14 Dec 2026) adds no colour. A ticked set card is cobalt-50 with a 2 px cobalt edge; inside it an unticked box or radio takes a cobalt-400 edge, because cobalt-300 reaches only 2.69 : 1 on cobalt-50. The step bar, the progress rows, the chips and the warning reuse the pairs above. Measured:

| pair | ratio |
|---|---|
| ticked card edge, shape: `#21468b` on cobalt-50 `#eef2f8` | 8.08 : 1 |
| box or radio edge inside a ticked card, shape: `#4d69a4` on `#eef2f8` (cobalt-300 `#8095bd` rejected: 2.69) | 4.83 : 1 |
| box or radio edge on a white card, shape: `#8095bd` on `#ffffff` | 3.02 : 1 |
| text and muted mono on a ticked card: `#152d5c` / `#4d69a4` on `#eef2f8` | 11.97 / 4.83 : 1 |
| progress bar, shape: `#21468b` on cobalt-100 `#dce3f0` | 7.04 : 1 |
| refused hex: white `!` on coral-600 `#c64e0b`; the hex on white, shape | 4.67 / 4.67 : 1 |
| waiting hex: cobalt-600 `#1b3a75` number on cobalt-100 | 8.53 : 1 |
| loaded hex: white check on forest-500 `#3d7c3a`, shape | 5.07 : 1 |
| chip Geladen: forest-700 `#2c5a2a` on forest-50 `#eef7ee`; its hex, shape | 7.37 / 4.63 : 1 |
| chip Niet geladen: coral-700 `#833307` on coral-50 `#fff3ea`; its hex, shape | 7.89 / 4.28 : 1 |
| production warning: coral-700 on coral-50; its coral-600 edge, shape | 7.89 / 4.28 : 1 |
| the plan card: `#0a172f` title and `#152d5c` text on cobalt-50; its cobalt hexes, shape | 15.89 / 11.97 / 8.08 : 1 |
| the loader's lines in mono: `#152d5c` on cobalt-50 | 11.97 : 1 |
| a password in mono: `#0a172f` on white | 17.85 : 1 |

## Sources and licences

The four dashboards (`LpEnvironments`, `LpStrategy`, `LpQuality`, the WBSO row on `LpCommercial`, the eight cards on `LpToday`, and their 390 px versions, 15 Dec 2026) add one surface: the warm row tint `#fff8f3` (coral-25, between white and coral-50) behind an environment with a fault in the status table, so the trouble rows read as a group without a chip per row. The two-figure KPI card draws the total in forest-700 and the problem in red-700, both on white. Chart fills stay the kit's: cobalt for the measured series, cobalt-300 for the open or secondary part, cobalt-900 for a reference line, forest-500, coral-600 and vermilion only where a day, a bar or a segment means ok, warning or failure. Adjacent fills in a stacked bar are separated by a 2 px gap of the surface, never by a border. Measured:

| pair | ratio |
|---|---|
| forest-700 `#2c5a2a` on white (the green total of a two-figure card) | 8.07 : 1 |
| red-700 `#8d1720` on white (the red problem figure and its label) | 9.23 : 1 |
| cobalt-900 `#0a172f` / cobalt-700 `#152d5c` / cobalt-400 `#4d69a4` on the warm row `#fff8f3` | 16.98 / 12.79 / 5.16 : 1 |
| red-700 on red-50 and coral-700 on coral-50 chips, over the warm row (the chip carries its own tint) | 7.85 / 7.89 : 1 |
| vermilion `#ae1c28` and coral-600 `#c64e0b` status hexes on the warm row, shapes | 6.67 / 4.44 : 1 |
| cobalt-300 `#8095bd` bar segment on white, shape | 3.02 : 1 |
| cobalt-600 `#1b3a75` initials on cobalt-100 hex avatars in the tables | 8.53 : 1 |
| white on forest-500 / on vermilion (the audit quarter hex, the backup check and cross hexes) | 5.07 / 7.01 : 1 |
| cobalt-900 reference line on cobalt-50 (the forecast's future area) and on white | 15.89 / 17.85 : 1 |
| day strip: forest-500, coral-600 and vermilion cells on white, shapes, each separated by a 1 px gap | 5.07 / 4.67 / 7.01 : 1 |

- Colours, radii, hex geometry: this repo, `tokens.css` and `brand/tokens.json` (EUPL-1.2, Conduction's own brand). Kit rules applied: `CLAUDE.md` of this repo (pointy-top hexes only, one orange per component, orange on a cobalt surface, logos on white).
- Copy and structure: www.conduction.nl (hero, stats strip, most installed, two doors, partners, clients, closing call, footer columns and legal line), rewritten to the Conduction voice (`je`, sentence case, no em-dashes, under 16 words).
- Typefaces: Figtree (SIL OFL 1.1) and IBM Plex Mono (SIL OFL 1.1), via Google Fonts as `typography.css` declares.
- Logos: `logos/` are copies of `brand/assets/` (wordmark, avatar, white variants); `emblem-grijs.svg` is the avatar in cobalt-300. `illustrations/` holds the partner marks from `brand/assets/partners/` (Acato, Shift2, Centric, Procolix, BCT, Open Gemeenten, xxllnc, iO, Nextcloud) and the white Nextcloud logo, each the property of its owner, shown on white as the kit requires.
- App glyphs: `brand/assets/apps/glyphs/` (Conduction's own), inlined as SVG so they follow the hex colour.

The Talk boards (`Tk*`, `TalkApp`, 16 Dec 2026) add no colour in light; the dark boards use the `:root[data-theme="dark"]` block of `tokens.css` as it stands. Two pairs needed a step up: the meta on the open conversation row is cobalt-700 (cobalt-400 on cobalt-100 is 4.21 : 1) and the composer's edge on the cobalt-50 ground is cobalt-400 (cobalt-300 there is 2.69 : 1). Measured:

| pair | ratio |
|---|---|
| conversation name `#0a172f` on white / on the open row cobalt-100 | 17.85 / 13.85 : 1 |
| last message and time `#4d69a4` on white; on the open row it is `#152d5c` | 5.42; 10.43 : 1 |
| unread counter white on cobalt; mention counter white on coral-600 | 9.08 / 4.67 : 1 |
| compact button Start gesprek: white on cobalt; the ghost button cobalt on white, its edge cobalt-300 (shape) | 9.08; 9.08; 3.02 : 1 |
| bubble text `#152d5c` on white / on the own bubble cobalt-100; bold `#0a172f` on cobalt-100 | 13.45 / 10.43; 13.85 : 1 |
| link `#21468b` on white / on cobalt-100 | 9.08 / 7.04 : 1 |
| hex list number white on cobalt (11 px bold); hex bullet cobalt on cobalt-100 (shape) | 9.08; 7.04 : 1 |
| quote text and rail `#4d69a4` on white | 5.42 : 1 |
| code block `#dce3f0` on `#0a172f` | 13.85 : 1 |
| reaction pill text on white / own pill on cobalt-100 | 13.45 / 10.43 : 1 |
| read marker `#4d69a4` on cobalt-50; its check `#21468b` on cobalt-50 (shape) | 4.83; 8.08 : 1 |
| composer placeholder `#4d69a4` on white; composer edge `#4d69a4` on cobalt-50 (shape); the rejected cobalt-300 there | 5.42; 4.83; 2.69 : 1 |
| tab label `#152d5c` on white; active tab and its line `#21468b` on white | 13.45; 9.08 : 1 |
| participant initials cobalt-600 on cobalt-100 (13 px bold); group avatar white on cobalt | 8.53; 9.08 : 1 |
| status hex online forest-500 / busy coral-600 / offline cobalt-300 on white (shape) | 5.07 / 4.67 / 3.02 : 1 |
| Moderator label `#4d69a4` on white | 5.42 : 1 |
| dialog title `#0a172f` on white; nav item `#152d5c` on white; the current one `#0a172f` on cobalt-100 | 17.85; 13.45; 13.85 : 1 |
| radio and switch edge cobalt-300 on white (shape); the knob white on cobalt (shape) | 3.02; 9.08 : 1 |
| the dialog card on the dimmed ground `#656f7f` (shape) | 5.08 : 1 |
| dark: title white on cobalt-800 / on cobalt-900 | 15.68 / 17.85 : 1 |
| dark: body cobalt-100 on cobalt-800 / on cobalt-700 | 12.16 / 10.43 : 1 |
| dark: muted cobalt-200 on cobalt-800 / on cobalt-700 / on cobalt-900 | 8.77 / 7.52 / 9.99 : 1 |
| dark: primary button and counter cobalt-900 on cobalt-300; the cobalt-300 button on cobalt-800 / on cobalt-900 (shape) | 5.91; 5.19 / 5.91 : 1 |
| dark: link cobalt-200 on cobalt-800 / on cobalt-700 | 8.77 / 7.52 : 1 |
| dark: mention counter cobalt-900 on KNVB orange; the orange hex on cobalt-800 (shape) | 5.93; 5.21 : 1 |
| dark: code block cobalt-100 on cobalt-900 | 13.85 : 1 |
| dark: avatar initials white on cobalt-700 | 13.45 : 1 |
| dark: status hex forest-300 / coral-300 / cobalt-300 on cobalt-800 (shape) | 5.91 / 8.90 / 5.19 : 1 |
| dark: quote rail, field edge and active tab line cobalt-300 on cobalt-800 (shape) | 5.19 : 1 |
| dark: hairline cobalt-600 on cobalt-800 (decorative, no requirement) | 1.43 : 1 |

Bestanden (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| folder hex cobalt on white (shape); file hex cobalt-100 with its glyph cobalt-600 | 9.08 / 8.53 : 1 |
| file name cobalt-900 on white / on the selected row cobalt-100; extension cobalt-400 on white | 17.85 / 13.85 / 5.42 : 1 |
| size in mono cobalt-400 on white; on the selected row cobalt-700 on cobalt-100 | 5.42 / 10.43 : 1 |
| filter chip: pressed white on cobalt; edge cobalt-400 on the cobalt-50 ground (shape, cobalt-300 there is 2.69) | 9.08 / 4.83 : 1 |
| checkbox edge cobalt-300 on white (shape); ticked white check on cobalt | 3.02 / 9.08 : 1 |
| compact New button white on cobalt; path crumb cobalt-700 on white, current cobalt-900 | 9.08 / 13.45 / 17.85 : 1 |
| quota bar cobalt on cobalt-100 (shape); quota text cobalt-400 on white | 7.04 / 5.42 : 1 |
| favourite star KNVB orange on white (shape) | 3.01 : 1 |
| permission button cobalt-700 on white, edge cobalt-300 (shape) | 13.45 / 3.02 : 1 |
| share name cobalt-900 on white; share meta cobalt-400 on white | 17.85 / 5.42 : 1 |
| dialog: chosen folder cobalt-900 on cobalt-100; large buttons white on cobalt, ghost cobalt on white | 13.85 / 9.08 / 9.08 : 1 |
| dark: name white on cobalt-800 / on the selected row cobalt-700; size cobalt-200 on cobalt-800 | 15.68 / 13.45 / 8.77 : 1 |
| dark: folder hex cobalt-300 on cobalt-800 (shape); file glyph white on cobalt-700 | 5.19 / 13.45 : 1 |
| dark: chip pressed cobalt-900 on cobalt-300; chip edge cobalt-300 on cobalt-900 (shape) | 5.91 / 5.91 : 1 |
| dark: star KNVB orange on cobalt-800 (shape); quota bar cobalt-300 on cobalt-700 (shape) | 5.21 / 4.45 : 1 |

Mail (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| large New message button white on cobalt; account address mono cobalt-400 on white | 9.08 / 5.42 : 1 |
| folder counter cobalt-700 on cobalt-100; the open folder's counter white on cobalt | 10.43 / 9.08 : 1 |
| label hexes cobalt / forest-500 / coral-600 on white (shape) | 9.08 / 5.07 / 4.67 : 1 |
| list: sender cobalt-900 on white / on the open row cobalt-100; subject cobalt-700; first line cobalt-400 on white, cobalt-700 on the open row | 17.85 / 13.85 / 13.45 / 5.42 / 10.43 : 1 |
| unread hex cobalt on white / on cobalt-100 (shape); lead chip white on coral-600; label chip cobalt-700 on cobalt-100 | 9.08 / 7.04 / 4.67 / 10.43 : 1 |
| conversation title cobalt-900 on white; chips cobalt-700 on cobalt-100; count cobalt-400 on white | 17.85 / 10.43 / 5.42 : 1 |
| message body cobalt-700 on white; signature cobalt-400; link cobalt; attachment extension cobalt-600 on cobalt-100 | 13.45 / 5.42 / 9.08 / 8.53 : 1 |
| reply bar: white on cobalt; ghost cobalt on white with a cobalt-400 edge on the cobalt-50 ground (shape; cobalt-300 there is 2.69) | 9.08 / 9.08 / 4.83 : 1 |
| compose: recipient pill cobalt-900 on cobalt-100; placeholder cobalt-400 on white; Cc and Bcc links cobalt on white | 13.85 / 5.42 / 9.08 : 1 |
| compose: draft saved mono cobalt-400 on white; Send white on cobalt; Send later cobalt on white | 5.42 / 9.08 / 9.08 : 1 |
| settings: field edge cobalt-300 on white (shape); switch white knob on cobalt; radio checked white dot on cobalt | 3.02 / 9.08 / 9.08 : 1 |
| dark: sender white on cobalt-800 / on cobalt-700; first line cobalt-200 on cobalt-800 / cobalt-100 on cobalt-700 | 15.68 / 13.45 / 8.77 / 10.43 : 1 |
| dark: unread hex cobalt-300 on cobalt-800 (shape); lead chip cobalt-900 on KNVB orange; label chip cobalt-100 on cobalt-700 | 5.19 / 5.93 / 10.43 : 1 |
| dark: New message cobalt-900 on cobalt-300; ghost reply cobalt-300 on cobalt-900; attachment extension white on cobalt-700 | 5.91 / 5.91 / 13.45 : 1 |
| dark: label hexes forest-300 / coral-300 / cobalt-300 on cobalt-800 (shape) | 5.91 / 8.90 / 5.19 : 1 |

Agenda (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| large New event button white on cobalt; mini month numbers cobalt-700 on white, this week cobalt-900 on cobalt-100, today white on cobalt | 9.08 / 13.45 / 13.85 / 9.08 : 1 |
| calendar hexes cobalt / forest-500 / coral-600 / cobalt-400 on white (shape) | 9.08 / 5.07 / 4.67 / 5.42 : 1 |
| toolbar: Today cobalt on white with a cobalt-300 edge (shape); segment pressed white on cobalt; title cobalt-900; week in mono cobalt-400 | 9.08 / 3.02 / 9.08 / 17.85 / 5.42 : 1 |
| day head number cobalt-900 on white, today white on cobalt; day name mono cobalt-400 on white | 17.85 / 9.08 / 5.42 : 1 |
| event title cobalt-900 on cobalt-100; event time cobalt-700 on cobalt-100; chosen event white on cobalt | 13.85 / 10.43 / 9.08 : 1 |
| event rails on cobalt-100 (shape): cobalt / forest-500 / coral-600 / cobalt-400 | 7.04 / 3.93 / 3.62 / 4.21 : 1 |
| hour labels mono cobalt-400 on white; now line coral-600 on white / on today's cobalt-50 (shape) | 5.42 / 4.67 / 4.16 : 1 |
| month: + 1 more cobalt on white; days outside the month cobalt-400 on white | 9.08 / 5.42 : 1 |
| editor: field text cobalt-900 on white, edge cobalt-300 (shape); labels cobalt-400; placeholder cobalt-400 | 17.85 / 3.02 / 5.42 : 1 |
| editor: participant status hexes forest-500 / cobalt-300 on white (shape); Save white on cobalt; Delete ghost cobalt on white | 5.07 / 3.02 / 9.08 / 9.08 : 1 |
| dark: event title cobalt-100 on cobalt-700; chosen event cobalt-900 on cobalt-300; hour labels cobalt-200 on cobalt-800 | 10.43 / 5.91 / 8.77 : 1 |
| dark: rails on cobalt-700 (shape): cobalt-300 / forest-300 / coral-300 / cobalt-200 | 4.45 / 5.07 / 7.63 / 7.52 : 1 |
| dark: now line KNVB orange on cobalt-800 / on today's column #0d1d3c (shape); today's hex cobalt-900 on cobalt-300 | 5.21 / 5.55 / 5.91 : 1 |
| dark: calendar hexes cobalt-300 / forest-300 / coral-300 / cobalt-200 on cobalt-800 (shape) | 5.19 / 5.91 / 8.90 / 8.77 : 1 |

Taken (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| collection counters cobalt-700 on cobalt-100; open list counter white on cobalt; list hexes cobalt / forest-500 / cobalt-400 / coral-600 on white (shape) | 10.43 / 9.08 / 9.08 / 5.07 / 5.42 / 4.67 : 1 |
| head title cobalt-900 on white; count mono cobalt-400; sort button cobalt on white with cobalt-300 edge (shape) | 17.85 / 5.42 / 9.08 / 3.02 : 1 |
| add field: placeholder cobalt-400 on white; edge cobalt-400 on the cobalt-50 ground (shape); plus cobalt on white | 5.42 / 4.83 / 9.08 : 1 |
| task title cobalt-900 on white / on the chosen row cobalt-100; subtask count cobalt-400 on white; checkbox edge cobalt-300 (shape); done check white on cobalt | 17.85 / 13.85 / 5.42 / 3.02 / 9.08 : 1 |
| priority hex: white ! on coral-600 (11 px bold) / white on cobalt; coral-600 hex on white and on cobalt-100 (shape) | 4.67 / 9.08 / 4.67 / 3.62 : 1 |
| due chip cobalt-700 on cobalt-100; today white on cobalt; late white on coral-600 | 10.43 / 9.08 / 4.67 : 1 |
| week heads: mono cobalt-400 on white, today cobalt on white; list name under a task cobalt-400 on white | 5.42 / 9.08 / 5.42 : 1 |
| sidebar: labels cobalt-400 on white; field text cobalt-900; progress bar cobalt on cobalt-100 (shape); tag chip cobalt-900 on cobalt-100; last change mono cobalt-400 | 5.42 / 17.85 / 7.04 / 13.85 / 5.42 : 1 |
| done subtask struck through cobalt-400 on white | 5.42 : 1 |
| dark: title white on cobalt-800 / on cobalt-700; subtask count cobalt-200 on cobalt-800; checkbox edge cobalt-300 on cobalt-800 (shape) | 15.68 / 13.45 / 8.77 / 5.19 : 1 |
| dark: priority hex cobalt-900 on KNVB orange / on cobalt-300; today chip cobalt-900 on cobalt-300; due chip cobalt-100 on cobalt-700 | 5.93 / 5.91 / 5.91 / 10.43 : 1 |
| dark: list hexes cobalt-300 / forest-300 / cobalt-200 / coral-300 on cobalt-800 (shape); progress bar cobalt-300 on cobalt-700 (shape) | 5.19 / 5.91 / 8.77 / 8.90 / 4.45 : 1 |

Notities (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| large New note button white on cobalt; counters cobalt-700 on cobalt-100 (white on cobalt when open); favourite star coral-600 on white (shape) / on the open row cobalt-100 (shape) | 9.08 / 10.43 / 9.08 / 4.67 / 3.62 : 1 |
| note title cobalt-900 on white / on cobalt-100; sidebar subname and path mono cobalt-400 on white | 17.85 / 13.85 / 5.42 : 1 |
| menu bar icons cobalt-700 on white; pressed cobalt-900 on cobalt-100; save-status hex forest-500 on white (shape); avatar white on cobalt | 13.45 / 13.85 / 5.07 / 9.08 : 1 |
| document: title cobalt-900 on white; body cobalt-700; link cobalt; task tick white on cobalt; task box edge cobalt-300 (shape); done line cobalt-400 | 17.85 / 13.45 / 9.08 / 9.08 / 3.02 / 5.42 : 1 |
| document: table head mono cobalt-400; code cobalt-100 on cobalt-900; quote cobalt-400 with a cobalt-400 rail (shape); hex bullet cobalt on white (shape) | 5.42 / 13.85 / 5.42 / 9.08 : 1 |
| sidebar: tabs cobalt-700 on white, the open tab cobalt; labels cobalt-400; values cobalt-900; row icons cobalt-400 (shape) | 13.45 / 9.08 / 5.42 / 17.85 : 1 |
| settings: button group cobalt on white, chosen white on cobalt, edge cobalt-400 (shape); description cobalt-400; kbd cobalt-900 on cobalt-50; nav current cobalt-900 on cobalt-100 | 9.08 / 9.08 / 5.42 / 15.89 / 13.85 : 1 |
| dark: note title white on cobalt-800 / on cobalt-700; first line cobalt-200 on cobalt-800; star KNVB orange on cobalt-800 (shape) | 15.68 / 13.45 / 8.77 / 5.21 : 1 |
| dark: body cobalt-100 on cobalt-800; link cobalt-200; task tick cobalt-900 on cobalt-300; box edge cobalt-300 on cobalt-800 (shape); done line cobalt-200 | 12.16 / 8.77 / 5.91 / 5.19 / 8.77 : 1 |
| dark: toolbar pressed white on cobalt-700; saved hex forest-300 on cobalt-800 (shape); quote rail cobalt-300 on cobalt-800 (shape) | 13.45 / 5.91 / 5.19 : 1 |
| dark: tabs cobalt-100 on cobalt-800, the open tab cobalt-300; chosen button cobalt-900 on cobalt-300; kbd white on cobalt-700 | 12.16 / 5.19 / 5.91 / 13.45 : 1 |

Notities follows the real markup (16 Dec 2026): the pairs of the redrawn row are the Notities table above, measured again.

Tabellen (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| navigation: entry text cobalt-700 on white, open row cobalt-900 on cobalt-100, counters cobalt-700 on cobalt-100 (cobalt-900 counter white on cobalt when open); caption mono cobalt-400 on white | 13.45 / 13.85 / 10.43 / 9.08 / 5.42 : 1 |
| options bar: Rij maken cobalt on white with a cobalt-400 edge (shape); page input and select cobalt-900 on white; disabled pager icons cobalt-400 (shape) | 9.08 / 5.42 / 17.85 : 1 |
| grid: head mono cobalt-700 on cobalt-100; title cobalt-900 on white / on the selected row cobalt-100; chips cobalt-900 on cobalt-100; date mono cobalt-400 on white; progress cobalt on cobalt-100 (shape) | 10.43 / 17.85 / 13.85 / 5.42 / 7.04 : 1 |
| dialog: labels cobalt-900 on white; required star KNVB orange on white (shape); hint cobalt-400; field edge cobalt-400 (shape); Verwijderen #8d1720 on white; Opslaan white on cobalt | 17.85 / 3.01 / 5.42 / 9.23 / 9.08 : 1 |
| sidebar: description cobalt-400 / cobalt-700 on white; tabs cobalt-700, open tab cobalt; share names cobalt-900, meta cobalt-400; internal-link hex cobalt (shape); user bubble cobalt-900 on cobalt-100 | 5.42 / 13.45 / 9.08 / 17.85 / 13.85 : 1 |
| dark: head mono cobalt-100 on cobalt-700; title white on cobalt-800 / on cobalt-700; chips white on cobalt-700; date cobalt-200 on cobalt-800; Verwijderen #f2b8a2 on cobalt-800; Opslaan cobalt-900 on cobalt-300 | 10.43 / 15.68 / 13.45 / 8.77 / 9.07 / 5.91 : 1 |

Tabellen follows the real markup (16 Dec 2026): the pairs of the redrawn row are the Tabellen table above, measured again.

Deck (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| large New board button white on cobalt; board hexes cobalt / forest-500 / coral-600 / cobalt-400 on white (shape) | 9.08 / 9.08 / 5.07 / 4.67 / 5.42 : 1 |
| overview: initials white on forest-500 / on coral-600 / on cobalt-400 (13 px bold); name cobalt-900; meta cobalt-400; activity mono cobalt-400 | 5.07 / 4.67 / 5.42 / 17.85 / 5.42 : 1 |
| board: list names cobalt-900 on cobalt-50; count mono cobalt-400 on cobalt-50; Add a card cobalt on cobalt-50 with a dashed cobalt-400 edge (shape) | 15.89 / 4.83 / 8.08 / 4.83 : 1 |
| card: title cobalt-900 on white; label chip cobalt-900 on cobalt-100 with hexes coral-600 / cobalt / forest-500 / cobalt-400 (shape); counts mono cobalt-400 | 17.85 / 13.85 / 3.62 / 7.04 / 3.93 / 4.21 / 5.42 : 1 |
| card: due date cobalt-700 on white; today cobalt; late coral-600; chosen card edge cobalt on white (shape); avatar initials cobalt-600 on cobalt-100 (9 px bold) and white on cobalt | 13.45 / 9.08 / 4.67 / 9.08 / 8.53 / 9.08 : 1 |
| sidebar: labels cobalt-400 on white; assigned chip cobalt-900 on cobalt-100; progress bar cobalt on cobalt-100 (shape); checklist box edge cobalt-300 (shape); tick white on cobalt; comment cobalt-700 | 5.42 / 13.85 / 7.04 / 3.02 / 9.08 / 13.45 : 1 |
| foot: Move to Done white on cobalt; Archive cobalt on white with cobalt-300 edge (shape) | 9.08 / 9.08 / 3.02 : 1 |
| dark: card title white on cobalt-800; counts cobalt-200; label hexes coral-300 / cobalt-300 / forest-300 / cobalt-200 on cobalt-700 (shape); chosen edge cobalt-300 on cobalt-900 (shape) | 15.68 / 8.77 / 7.63 / 4.45 / 5.07 / 7.52 / 5.91 : 1 |
| dark: late due KNVB orange on cobalt-800; today cobalt-300 on cobalt-800; overview initials cobalt-900 on forest-300 / on coral-300 / on cobalt-200; Add a card cobalt-300 on cobalt-900 with a cobalt-300 dashed edge (shape) | 5.21 / 5.19 / 6.73 / 10.13 / 9.99 / 5.91 : 1 |

Contacten (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| large New contact button white on cobalt; counters cobalt-700 on cobalt-100, open white on cobalt; team hex white on cobalt (9 px bold) | 9.08 / 10.43 / 9.08 / 9.08 : 1 |
| list: letter heads mono cobalt-400 on white; name cobalt-900 on white / on cobalt-100; organisation cobalt-400 on white, cobalt-700 on the open row; avatar initials cobalt-600 on cobalt-100 and white on cobalt | 5.42 / 17.85 / 13.85 / 5.42 / 10.43 / 8.53 / 9.08 : 1 |
| head: name cobalt-900 on white; job title cobalt-400; Mail white on cobalt; Talk and Edit cobalt on white with a cobalt-300 edge (shape) | 17.85 / 5.42 / 9.08 / 9.08 / 3.02 : 1 |
| fields: label cobalt-400 on white; kind mono cobalt-400; value cobalt-900; link cobalt; action icon cobalt-700; field edge cobalt-300 (shape) | 5.42 / 5.42 / 17.85 / 9.08 / 13.45 / 3.02 : 1 |
| side cards: group chip cobalt-900 on cobalt-100 with a cobalt hex (shape); related meta cobalt-400; address book mono cobalt-400 | 13.85 / 7.04 / 5.42 / 5.42 : 1 |
| edit bar and dialog: Save white on cobalt; Cancel cobalt on white; drop zone dashed edge cobalt-300 on white (shape); drop text cobalt-400; file extension cobalt-600 on cobalt-100 | 9.08 / 9.08 / 3.02 / 5.42 / 8.53 : 1 |
| dark: name white on cobalt-800 / on cobalt-700; organisation cobalt-200 on cobalt-800 / cobalt-100 on cobalt-700; link cobalt-200 on cobalt-800; Mail cobalt-900 on cobalt-300 | 15.68 / 13.45 / 8.77 / 10.43 / 8.77 / 5.91 : 1 |
| dark: avatar initials white on cobalt-700; colleagues cobalt-900 on cobalt-300; field edge cobalt-300 on cobalt-800 (shape); group chip cobalt-100 on cobalt-700 with a cobalt-300 hex (shape) | 13.45 / 5.91 / 5.19 / 10.43 / 4.45 : 1 |

Instellingen (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| navigation: section eyebrow mono cobalt-400 on white; open row cobalt-900 on cobalt-100; page title cobalt-900 on cobalt-50; lede cobalt-400 on cobalt-50 | 5.42 / 13.85 / 15.89 / 4.83 : 1 |
| card title cobalt-900 on white with the KNVB hex bullet on white (shape); hint cobalt-400; labels cobalt-900; field text cobalt-900; field edge cobalt-300 (shape); placeholder cobalt-400 | 17.85 / 3.01 / 5.42 / 17.85 / 17.85 / 3.02 / 5.42 : 1 |
| scope button cobalt-700 on white with cobalt-300 edge (shape); its lock cobalt-400; its globe cobalt; verified hex forest-500 on white (shape); verified mono cobalt-400 | 13.45 / 3.02 / 5.42 / 9.08 / 5.07 / 5.42 : 1 |
| avatar initials white on cobalt (30 px bold); ghost buttons cobalt on white; quota bar cobalt on cobalt-100 (shape); switch knob white on cobalt | 9.08 / 9.08 / 7.04 / 9.08 : 1 |
| security: Change password white on cobalt; 2FA status hex forest-500 on white (shape); device hex glyph cobalt-600 on cobalt-100, current white on cobalt; time mono cobalt-400; app password cobalt-100 on cobalt-900, bold white on cobalt-900 | 9.08 / 5.07 / 8.53 / 9.08 / 5.42 / 13.85 / 17.85 : 1 |
| appearance: theme card name cobalt-900 on white / on the chosen card cobalt-50; description cobalt-400 on white / on cobalt-50; chosen edge cobalt on cobalt-50 (shape); accent hexes cobalt / forest-500 / coral-600 / cobalt-700 / vermilion on white (shape); the chosen ring KNVB orange on white (shape) | 17.85 / 15.89 / 5.42 / 4.83 / 8.08 / 9.08 / 5.07 / 4.67 / 13.45 / 7.01 / 3.01 : 1 |
| dark: title white on cobalt-900; lede cobalt-200 on cobalt-900; card title white on cobalt-800; hint cobalt-200 on cobalt-800; field text white; field edge cobalt-300 on cobalt-800 (shape); KNVB bullet on cobalt-800 (shape) | 17.85 / 9.99 / 15.68 / 8.77 / 15.68 / 5.19 / 5.21 : 1 |
| dark: chosen theme card edge cobalt-300 on cobalt-900 (shape); switch knob cobalt-900 on cobalt-300; accent hexes carry an inset cobalt-100 ring of 2 px on cobalt-800 (shape), so the ring and not the fill carries 3:1; the ring against vermilion | 5.91 / 5.91 / 12.16 / 5.44 : 1 |

Talk follows the real markup (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| day label mono cobalt-400 on cobalt-50 (the chip ground is gone, the hairlines are cobalt-200, decorative) | 4.83 : 1 |
| system message cobalt-400 on cobalt-50; mention chip cobalt-900 on cobalt-100 | 4.83 / 13.85 : 1 |
| author name cobalt-900 on cobalt-50; time and check in the bubble cobalt-400 on white / on the own bubble cobalt-100 | 15.89 / 5.42 / 4.21 : 1 |
| top-bar description cobalt-400 on white; the settings edit field text cobalt-900 on white, edge cobalt-300 (shape) | 5.42 / 17.85 / 3.02 : 1 |
| dark: day label cobalt-200 on cobalt-900; time cobalt-200 on cobalt-800 / on cobalt-700; author white on cobalt-900 | 9.99 / 8.77 / 7.52 / 17.85 : 1 |

Bestanden follows the real markup (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| folder hex cobalt on white (shape); file hex cobalt-100 with its glyph cobalt-600 | 9.08 / 8.53 : 1 |
| file name cobalt-900 on white / on the selected row cobalt-100; extension cobalt-400 on white | 17.85 / 13.85 / 5.42 : 1 |
| size in mono cobalt-400 on white; on the selected row cobalt-700 on cobalt-100 | 5.42 / 10.43 : 1 |
| filter chip: pressed white on cobalt; edge cobalt-400 on the cobalt-50 ground (shape, cobalt-300 there is 2.69) | 9.08 / 4.83 : 1 |
| checkbox edge cobalt-300 on white (shape); ticked white check on cobalt | 3.02 / 9.08 : 1 |
| compact New button white on cobalt; path crumb cobalt-700 on white, current cobalt-900 | 9.08 / 13.45 / 17.85 : 1 |
| quota bar cobalt on cobalt-100 (shape); quota text cobalt-400 on white | 7.04 / 5.42 : 1 |
| favourite star KNVB orange on white (shape) | 3.01 : 1 |
| permission button cobalt-700 on white, edge cobalt-300 (shape) | 13.45 / 3.02 : 1 |
| share name cobalt-900 on white; share meta cobalt-400 on white | 17.85 / 5.42 : 1 |
| dialog: chosen folder cobalt-900 on cobalt-100; large buttons white on cobalt, ghost cobalt on white | 13.85 / 9.08 / 9.08 : 1 |
| dark: name white on cobalt-800 / on the selected row cobalt-700; size cobalt-200 on cobalt-800 | 15.68 / 13.45 / 8.77 : 1 |
| dark: folder hex cobalt-300 on cobalt-800 (shape); file glyph white on cobalt-700 | 5.19 / 13.45 : 1 |
| dark: chip pressed cobalt-900 on cobalt-300; chip edge cobalt-300 on cobalt-900 (shape) | 5.91 / 5.91 : 1 |
| dark: star KNVB orange on cobalt-800 (shape); quota bar cobalt-300 on cobalt-700 (shape) | 5.21 / 4.45 : 1 |
| filter buttons: cobalt-700 on white with a cobalt-400 edge on cobalt-50 (shape); active white on cobalt; navigation search edge cobalt-300 on white (shape) | 13.45 / 4.83 / 9.08 / 3.02 : 1 |
| sidebar subname mono cobalt-400 on white; sharing section head cobalt-900; entry description cobalt-400 | 5.42 / 17.85 / 5.42 : 1 |

Agenda follows the real markup (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| axis labels cobalt-700 on cobalt-100 (hour and all-day; cobalt-400 there is 4.2) | 10.43 : 1 |
| calendar entry name cobalt-700 on white; caption mono cobalt-400; entry hexes cobalt / forest-500 / coral-600 / cobalt-400 on white (shape) | 13.45 / 5.42 / 9.08 / 5.07 / 4.67 / 5.42 : 1 |
| title cobalt-900 on white, year cobalt-400, week mono cobalt-400; Vandaag cobalt on white with cobalt-300 edge (shape); view button focus ring KNVB on white (shape) | 17.85 / 5.42 / 5.42 / 9.08 / 3.02 / 3.01 : 1 |
| event title cobalt-900 on cobalt-100; time cobalt-700 on cobalt-100; rails cobalt / forest-500 / coral-600 / cobalt-400 on cobalt-100 (shape); selected white on cobalt | 13.85 / 10.43 / 7.04 / 3.93 / 3.62 / 4.21 / 9.08 : 1 |
| now line coral-600 on white / on today's cobalt-50 (shape); day name mono cobalt-400 on white / on the weekend cobalt-50 | 4.67 / 4.16 / 5.42 / 4.83 : 1 |
| popover and editor: labels cobalt-400 on white; field text cobalt-900; edges cobalt-300 (shape); title field cobalt-900; participant status hexes forest-500 / cobalt-300 (shape); Opslaan white on cobalt; Meer cobalt on white | 5.42 / 17.85 / 3.02 / 17.85 / 5.07 / 3.02 / 9.08 / 9.08 : 1 |
| dark: event title cobalt-100 on cobalt-700; time cobalt-100; axis labels cobalt-100 on cobalt-700; rails cobalt-300 / forest-300 / coral-300 / cobalt-200 on cobalt-700 (shape); selected cobalt-900 on cobalt-300; now line KNVB on cobalt-800 (shape) | 10.43 / 10.43 / 10.43 / 4.45 / 5.07 / 7.63 / 7.52 / 5.91 / 5.21 : 1 |


Deck follows the real markup (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| navigation: entry text cobalt-700 on white, open row cobalt-900 on cobalt-100; board hexes cobalt / forest-500 / coral-600 / cobalt-400 on white (shape); icons cobalt-400 (shape) | 13.45 / 13.85 / 9.08 / 5.07 / 4.67 / 5.42 : 1 |
| controls: title cobalt-900 on white; icon buttons cobalt on white; search edge cobalt-400 (shape) | 17.85 / 9.08 / 5.42 : 1 |
| stack: title mono cobalt-700 on cobalt-100; count cobalt-700 on white; cards: title cobalt-900 on white, label chips cobalt-900 on cobalt-100, badges mono cobalt-400 on white, due today cobalt, overdue coral-600, done forest-500 | 10.43 / 13.45 / 17.85 / 13.85 / 5.42 / 9.08 / 4.67 / 5.07 : 1 |
| board list: head mono cobalt-400 on white; names cobalt-900; avatars white on cobalt / cobalt-900 on cobalt-100 | 5.42 / 17.85 / 9.08 / 13.85 : 1 |
| card dialog: subname cobalt-400 on white; tabs cobalt-700, open tab cobalt on cobalt-100; selected chips cobalt-900 on cobalt-100; tertiary buttons cobalt on white; field edge cobalt-400 (shape); done dependency icon forest-500 (shape); description text cobalt-700 | 5.42 / 13.45 / 7.04 / 13.85 / 9.08 / 5.07 / 13.45 : 1 |
| dark: stack title cobalt-100 on cobalt-700; card title white on cobalt-800; chips white on cobalt-700; badges cobalt-200 on cobalt-800; overdue KNVB orange, done forest-300; open tab cobalt-200 on cobalt-700 | 10.43 / 15.68 / 13.45 / 8.77 / 5.21 / 5.91 / 7.52 : 1 |

Contacten follows the real markup (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| navigation: entry text cobalt-700 on white, open row cobalt-900 on cobalt-100, counters cobalt-700 on cobalt-100 (white on cobalt when open); captions and the teams hint cobalt-400 on white; New contact ghost cobalt on white with a cobalt-400 edge (shape) | 13.45 / 13.85 / 10.43 / 9.08 / 5.42 / 9.08 : 1 |
| list: names cobalt-900 on white / on cobalt-100; subtitles cobalt-400 on white, cobalt-700 on the open row; favourite star coral-600 (shape); avatars cobalt-900 on cobalt-100 and white on cobalt | 17.85 / 13.85 / 5.42 / 10.43 / 4.67 / 9.08 : 1 |
| details: name cobalt-900 on white; subtitle and labels cobalt-400; values cobalt-900; links cobalt; icon buttons cobalt; field edge cobalt-400 (shape); the photo button white on cobalt | 17.85 / 5.42 / 9.08 / 9.08 : 1 |
| settings: nav current cobalt-900 on cobalt-100; counts mono cobalt-400 on white; description cobalt-700; version cobalt-400; switch track edge cobalt-300 (shape) | 13.85 / 5.42 / 13.45 / 3.02 : 1 |
| dark: names white on cobalt-800 / on cobalt-700; subtitles and labels cobalt-200 on cobalt-800; links cobalt-200; star KNVB orange on cobalt-800 (shape); ghost edges cobalt-300 on cobalt-800 (shape) | 15.68 / 13.45 / 8.77 / 5.21 / 5.19 : 1 |

Mail follows the real markup (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| navigation: entry text cobalt-700 on white, open row cobalt-900 on cobalt-100, counters cobalt-700 on cobalt-100 (white on cobalt when open); account header mono cobalt-400 on white; New message ghost cobalt on white with a cobalt-400 edge (shape) | 13.45 / 13.85 / 10.43 / 9.08 / 5.42 / 9.08 : 1 |
| list: sender cobalt-900 on white / on cobalt-100; subject cobalt-700; preview and time cobalt-400 on white, cobalt-700 on the open row; unread hex cobalt (shape); star coral-600 (shape); tags cobalt-900 on cobalt-100 | 17.85 / 13.85 / 13.45 / 5.42 / 10.43 / 9.08 / 4.67 : 1 |
| thread: subject cobalt-900 on white; sender cobalt-900; address, preview, time and labels cobalt-400; body cobalt-700; link cobalt; bubbles cobalt-900 on cobalt-100; icon buttons cobalt | 17.85 / 5.42 / 13.45 / 9.08 / 13.85 : 1 |
| composer: title cobalt-900 on cobalt-100; labels cobalt-400 on white; chips cobalt-900 on cobalt-100; draft status cobalt-400; Cc/Bcc cobalt; Send white on cobalt | 13.85 / 5.42 / 13.85 / 9.08 / 9.08 : 1 |
| settings: nav current cobalt-900 on cobalt-100; button group cobalt on white, chosen white on cobalt, edge cobalt-400 (shape); form box edge cobalt-400 (shape) | 13.85 / 9.08 / 9.08 / 5.42 : 1 |
| dark: sender white on cobalt-800 / on cobalt-700; subject cobalt-100; preview and time cobalt-200; star KNVB orange (shape); composer header white on cobalt-700; Send cobalt-900 on cobalt-300 | 15.68 / 13.45 / 12.16 / 8.77 / 5.21 / 5.91 : 1 |

Taken follows the real markup (16 Dec 2026): the pairs this row adds, measured.

| pair | ratio |
|---|---|
| navigation: entry text cobalt-700 on white, open row cobalt-900 on cobalt-100, counters cobalt-700 on cobalt-100 (white on cobalt when open); list hexes forest-500 / cobalt / cobalt-400 / coral-600 on white (shape); settings caption mono cobalt-400 | 13.45 / 13.85 / 10.43 / 9.08 / 5.07 / 5.42 : 1 |
| header: field text cobalt-900 on white with a cobalt-400 edge (shape) on cobalt-100; icon buttons cobalt on cobalt-100 | 17.85 / 4.21 / 7.04 : 1 |
| rows: summary cobalt-900 on white / on cobalt-100; date mono cobalt-700, overdue coral-600, completed cobalt-400; checkbox edge cobalt-300 (shape), high priority coral-600 (shape); tags cobalt-900 on cobalt-100; progress ring cobalt on cobalt-100 (shape); star coral-600 (shape) | 17.85 / 13.85 / 13.45 / 4.67 / 5.42 / 3.02 / 7.04 : 1 |
| sidebar: values cobalt-900 on white; empty items cobalt-400; icons cobalt-400 (shape); tabs cobalt-700, open tab cobalt; chips cobalt-900 on cobalt-100; slider cobalt on cobalt-100 (shape) | 17.85 / 5.42 / 13.45 / 9.08 / 13.85 : 1 |
| dark: summary white on cobalt-800 / on cobalt-700; date cobalt-100 on cobalt-800; overdue and star KNVB orange (shape); header field white on cobalt-800 in a cobalt-700 bar; open tab cobalt-300 on cobalt-800 | 15.68 / 13.45 / 12.16 / 5.21 / 5.19 : 1 |
