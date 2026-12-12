# Common Ground token set

The look of [Common Ground](https://www.commonground.nl), the programme of the Vereniging van Nederlandse Gemeenten (VNG), as commonground.nl wears it. Conduction uses it on **commonground.nu**: the website that sells self-hosted Nextcloud setups as DAWO versions, the portal of a customer (a municipality or other public body running a DAWO tenant) and the DAWO workspace itself. Ruben confirmed on 12 December 2026 that VNG's full brand, logo included, may be used. The boards under `screens-src/commonground/` draw this set; the gallery picker offers it as `?ds=commonground`.

| file | one line |
|---|---|
| `commonground.css` | plain CSS custom properties (`--cg-*`), light on `:root`, dark under `:root[data-theme="dark"]`; the record of the design, every value from commonground.nl |

## What it is

Common Ground is two circles that overlap: a yellow one and a cyan one, and where they meet a navy diamond. That is the whole brand. The site is white with a light blue band and a cream card, navy buttons, navy headings, a short rounded uppercase wordmark, and the yellow and cyan only as fills.

- **Navy `#143462`** is the ink of the logo and the one action colour: every button, every heading, the header bar of the workspace, the diamond. Hover `#1B4D97`, the shade the live site's button takes.
- **Cyan `#00A1E5`** is the right circle: a fill, the band, a dot, the progress fill, never small text. As text and links it becomes `#006B99`, a derived value (5.9 : 1 on white).
- **Yellow `#F6AD00`** is the left circle and the band. The brand kit already carries it as `--c-commonground-yellow` (tokens.css, read from commonground.nl); it is a fill only, with navy ink on it, never white, never text. The logo file itself uses `#FFC200`; the set keeps that inside the logo and draws every surface in `#F6AD00`.
- **Tints** come from the live home page: the light blue `#EBF8FD` (the news band and the Zelfscan card) for the selected row and soft grounds, the cream `#FFEFCD` (the intro card) for a warm highlight.
- **Neutrals:** ink `#262D30` (the site's text colour), muted `#5A6469` and the field edge `#6F787D` (derived from the ink), hairline `#E3E3E3`, chip `#F5F5F5`, ground `#F5F7FA` in the workspace; the site stays white.
- **Shape:** 6 px on controls, fields and tiles (the site's tile radius), 12 px on cards, 24 px on the navy panel of the band and on hero images. Chips are pills. The diamond is a square turned 45 degrees, never rounded.
- **Type:** Nunito Sans, 400 for text, 600 for labels and navigation, 700 for headings and buttons, 800 only for the display line. Sizes 14/20, 15/22, 16/24, 18/26; headings 42/50, 30/38, 24/32, 20/28, 18/26. The wordmark voice, Nunito 800 uppercase with 0.12 em tracking, is for eyebrows and the one display line per page. The site serves Rijksoverheid Sans, which is licensed to the Rijksoverheid, so Nunito Sans stands in; Nunito (rounded) matches the rounded capitals of the logo.
- **Motif, the overlap:** two circles that share a diamond. As a 24 px mark it is the bullet of a list and the step you are on; as a 48 px mark it sits next to a section title; as the **band** it is a yellow half and a cyan half with a navy rounded panel across the seam, the hero of the site and the top of the sign-in page. The **diamond** alone, navy with white figures, is the counter: notifications, open tickets, the step number.
- **Elevation:** cards are flat with a 1 px edge `#E3E3E3`; the app menu, popovers and the sign-in card use the site's own `0 0 0 1px rgba(0,0,0,.08), 0 1px 8px rgba(0,0,0,.02)`.
- **Dark:** grounds `#0C1B33` and `#143462`, raised `#1B4D97`, text `#E6EDF7`, muted `#A9BAD6`, link `#5FC6F2`; yellow and cyan keep their value, the diamond becomes white on the circles.

## Contrast (WCAG 2.x, measured)

| pair | ratio |
|---|---|
| white on navy `#143462` (buttons, the bar) | 12.4 : 1 |
| white on navy hover `#1B4D97` | 8.2 : 1 |
| navy `#143462` on white / on the ground `#F5F7FA` / on `#EEF1F5` | 12.4 / 11.5 / 10.9 : 1 |
| navy on yellow `#F6AD00` (the band, the marked step) | 6.4 : 1 |
| ink `#262D30` on yellow `#F6AD00` | 7.3 : 1 |
| navy on the logo yellow `#FFC200` | 7.6 : 1 |
| navy on cyan `#00A1E5` | 4.3 : 1 (large text and UI only) |
| navy on the light blue `#EBF8FD` / on the cream `#FFEFCD` | 11.4 / 10.9 : 1 |
| ink `#262D30` on white / light blue / cream / chip `#F5F5F5` | 14.0 / 12.9 / 12.3 / 12.8 : 1 |
| muted `#5A6469` on white / ground / light blue / cream / `#EEF1F5` | 6.1 / 5.7 / 5.6 / 5.3 / 5.4 : 1 |
| cyan text `#006B99` on white / ground / light blue / cream | 5.9 / 5.5 / 5.4 / 5.2 : 1 |
| white on cyan text `#006B99` | 5.9 : 1 |
| field edge `#6F787D` on white (UI) | 4.5 : 1 |
| success `#1A7F37` on white / on `#E8F5EC` | 5.1 / 4.5 : 1 |
| warning `#9A3412` on white / on `#FFF4E5` | 7.3 / 6.7 : 1 |
| error `#B42318` on white / on `#FDECEA` | 6.6 / 5.8 : 1 |
| white on error `#B42318` (destructive button) | 6.6 : 1 |
| yellow `#F6AD00` on navy deep `#0C1B33` (UI) | 8.9 : 1 |
| dark: text `#E6EDF7` on `#0C1B33` / `#143462` | 14.6 / 10.5 : 1 |
| dark: muted `#A9BAD6` on `#0C1B33` / `#143462` | 8.8 / 6.3 : 1 |
| dark: link `#5FC6F2` on `#0C1B33` / `#143462` | 8.9 / 6.4 : 1 |

The credential boards (`PtCredential*`, 12 Dec 2026) add no colour. The ready rows sit on the light blue with a yellow rail, the reveal banner is navy with the yellow diamond and a yellow countdown bar, and the highlighted cards carry a 2 px yellow edge instead of a top band. Measured:

| pair | ratio |
|---|---|
| ready status on the light blue row: `#9a3412` on `#ebf8fd` | 6.74 : 1 |
| title on the light blue row: `#143462` on `#ebf8fd` | 11.42 : 1 |
| muted text on the light blue row: `#5a6469` on `#ebf8fd` | 5.60 : 1 |
| check on the green diamond: `#ffffff` on `#1a7f37` | 5.08 : 1 |
| green line on the success tint: `#1a7f37` on `#e8f5ec` | 4.52 : 1 |
| countdown and bullets on navy, shape: `#f6ad00` on `#143462` | 6.42 : 1 |
| list text on the navy card: `#e6edf7` on `#143462` | 10.50 : 1 |
| step notes on the navy card: `#a9bad6` on `#143462` | 6.29 : 1 |
| step number on the yellow diamond: `#143462` on `#f6ad00` | 6.42 : 1 |
| yellow card edge, 2 px: `#f6ad00` on `#ffffff` | 1.93 : 1 |

The yellow edge is decorative, like the hairline: the card is named by its heading and its chip, not by the edge.

Never: white on yellow (1.9 : 1), white on cyan (2.9 : 1), cyan as small text on white (2.9 : 1). The cyan circle on white measures 2.9 : 1, so the mark always carries its navy diamond, and a lone cyan dot is decorative next to a text label. The hairline `#E3E3E3` (1.3 : 1) is decorative; every control has a 1 px `#6F787D` edge or a filled ground.

## Sources and licences

- **Logo:** the official file on commonground.nl, `https://www.commonground.nl/file/embed/61f93e11-d016-4b59-b886-b7bb57acd8f6/fc0f6fb7-5d97-4758-8ee8-c50199731993_common_gound_logo_rgb-small-kopie.png` (PNG, 1719 by 709, sampled 12 December 2026: navy `#143462`, cyan `#00A1E5`, yellow `#FFC200`). `../logos/logo.svg` is a vector redraw of that file: the two circles (r 250, centres 300 apart) and the diamond (half diagonal 200) at the measured proportions, the wordmark set in Nunito 800 uppercase as outlines. `logo-wit.svg` is the same with a white wordmark; `emblem.svg` the mark alone; `emblem-wit.svg` the mark in white with the diamond cut out; `emblem-grijs.svg` the mark in `#949494` with a `#5A6469` diamond. Copyright VNG; used with VNG's permission as confirmed by Ruben on 12 December 2026.
- **Colour values:** the logo file above, the banner `https://www.commonground.nl/file/download/4f68bf07-a2ce-4819-ab71-43d14b82c5c7/header-homepage-cg.jpg` (yellow `#F6AD00`, cyan `#039FE4`, the navy panel), `https://www.commonground.nl/custom.css` (ink `#262D30`, the content-header yellow `#FFBC2C`, tile radius 6 px), `https://www.commonground.nl/static/frontend/style-P9PLmUR_.css` (Pleio's neutral ramp, corner and type scale) and the rendered home page (cream `#FFEFCD`, light blue `#EBF8FD`, button `#143462`, hover `#1B4D97`), all read on 12 December 2026. The site shows three yellows (`#FFC200` in the logo, `#F6AD00` in the banner, `#FFBC2C` in the Pleio theme); the set follows the brand kit and the banner with `#F6AD00` for surfaces and keeps `#FFC200` inside the logo. The custom properties file is Conduction-made (EUPL-1.2); the brand remains VNG's.
- **Typeface:** Nunito Sans and Nunito (SIL Open Font License 1.1, Google Fonts). Rijksoverheid Sans, the typeface commonground.nl serves, is licensed to the Rijksoverheid and not redistributed.
- **Thematiq:** `nldesign/css/tokens/` carries no Common Ground set (checked 12 December 2026), so nothing was generated from it; `vng.css` there is the VNG house style, not Common Ground.
- **Facts on the boards:** Common Ground is the national programme of VNG (Bisonspoor 3002 B807, 3605 LT Maarssen, commonground@vng.nl, site footer); its Zelfscan, Wiki and Fieldlab exist as named on the site. commonground.nu is Conduction's multi-tenant Nextcloud platform; platform.commonground.nu is its single sign-on. DAWO is the sovereign digital workplace on Nextcloud. The boards say "powered by Conduction" and name no hosting or operations partner. All customers, people, numbers and amounts on the boards are fictional.
