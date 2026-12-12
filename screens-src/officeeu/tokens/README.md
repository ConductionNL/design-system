# Office EU token set

The house style of [Office EU](https://office.eu), the European office suite of EUfforic Europe B.V. (The Hague), built on Nextcloud Hub. Office EU is a partner of Conduction; Ruben confirmed on 12 December 2026 that the full brand, logo included, may be used for Office EU's own environment, its customer environments and its client portal. The boards under `screens-src/officeeu/` draw this set; the gallery picker offers it as `?ds=officeeu`.

| file | one line |
|---|---|
| `officeeu.css` | plain CSS custom properties (`--oe-*`), light on `:root`, dark under `:root[data-theme="dark"]`; the record of the design, every value from office.eu's live CSS |

## What it is

Office EU looks like its website: a navy bar on top, white pages on a near-white ground, one bright blue for everything you can press, Montserrat throughout, generous rounded corners, and the yellow EU tag from the logo as the one warm accent.

- **Navy `#020434`** (`.bg-brand-navy`) is the identity: the header bar of the workplace and the site, every heading, the footer, the tag on a light ground.
- **Blue `#1570EF`** (`.bg-brand-blue`) is the one action colour: buttons, the active rail, focus, checked states, the progress fill. Hover and link text `#175CD3`.
- **Yellow `#FFE600`** is the EU tag of the logo. It is the brand's own element: a label with a round notch on its left, always with navy text. The set uses it for counters, "today", the step you are on, and the end of the tag line.
- **Teal `#00979E`** (`.bg-brand-teal`) marks what is live: a dot, an icon, the "live" segment. Never text: as text it becomes `#007A80`, a derived value.
- **Neutrals** are the site's: ink `#181D27`, body `#2E2E39`, muted `#535862`, placeholders `#717680`, the card edge `#E4E4EF`, the hairline `#E9EAEB`, soft `#EFF0F7`, the ground `#F9F9F9`.
- **Shape:** 8 px on controls and fields, 16 px on cards, 24 px on hero images, pills for eyebrows and chips. The site uses 6, 10, 16 and 24 px.
- **Type:** Montserrat, 400 for text, 500 for labels and navigation, 600 for headings and buttons, 700 only on the biggest numbers. Sizes 13/20, 14/22, 15/24, 16/26, 18/28; headings 44/52, 32/40, 24/32, 20/28, 18/26.
- **Motif, the tag line:** a 4 px navy line across the page that ends in a 96 px yellow block, like the wordmark that ends in the tag. It opens every page of the workplace, the sign-in card and the portal footer. On another set's boards `screens.css` draws it from `headerStyle: "officeeu"`.
- **The tag** as a component: `border-radius: 6px`, a 10 px round notch cut into the left edge (drawn as a radial-gradient mask-free pseudo element: a circle in the ground colour), navy on light, yellow on dark; counters are the small tag (20 px high), the step marker the large one.
- **Elevation:** cards are flat with a 1 px edge; the app menu, popovers and the sign-in card cast `0 2px 8px rgba(2, 4, 52, 0.05)`, the site's own shadow.
- **Dark:** grounds `#06060F` and `#0A0B2E`, raised `#1B1D49`, text `#E4E4EF`, muted `#B8B9CC`, link `#2E90FA`, the tag stays yellow. All four values sit in office.eu's CSS.

## Contrast (WCAG 2.x, measured)

| pair | ratio |
|---|---|
| white on blue `#1570EF` (buttons) | 4.57 : 1 |
| white on blue hover `#175CD3` | 5.99 : 1 |
| link `#175CD3` on white / on the ground `#F9F9F9` / on the tint `#EFF8FF` | 5.99 / 5.69 / 5.57 : 1 |
| blue `#1570EF` as text on white | 4.57 : 1 (never on the ground: 4.34) |
| white on navy `#020434` | 19.6 : 1 |
| navy `#020434` on yellow `#FFE600` (the tag) | 15.5 : 1 |
| navy hover `#1B1D49` on yellow | 12.6 : 1 |
| navy on the ground `#F9F9F9` | 18.7 : 1 |
| ink `#181D27` on white | 16.9 : 1 |
| text `#2E2E39` on white / on the ground | 13.4 / 12.7 : 1 |
| muted `#535862` on white / ground / chip `#F5F5F5` / soft `#EFF0F7` | 7.1 / 6.8 / 6.6 / 6.3 : 1 |
| site muted `#414651` on white | 9.5 : 1 |
| placeholder `#717680` on white | 4.56 : 1 (white fields only) |
| field edge `#717680` on white (UI) | 4.56 : 1 |
| teal text `#007A80` on white | 5.1 : 1 |
| teal `#00979E` dot on white (UI graphic) | 3.55 : 1 |
| success `#008138` on white / on `#ECFDF3` | 5.0 / 4.7 : 1 |
| warning `#B54708` on white / on `#FFFAEB` | 5.4 / 5.2 : 1 |
| error `#BF000F` on white / on `#FEF3F2` | 6.5 / 6.0 : 1 |
| white on destructive `#E40014` | 4.9 : 1 |
| dark: text `#E4E4EF` on `#0A0B2E` | 15.1 : 1 |
| dark: muted `#B8B9CC` on `#0A0B2E` / `#06060F` / `#1B1D49` | 9.9 / 10.4 / 8.2 : 1 |
| dark: link `#2E90FA` on `#0A0B2E` / `#06060F` | 5.9 / 6.2 : 1 |
| dark: yellow tag on `#0A0B2E`, navy text on it | 15.1 / 15.1 : 1 |

The card edge `#E4E4EF` (1.3 : 1) and the hairline `#E9EAEB` (1.2 : 1) are decorative; every control has a 1 px `#717680` edge or a filled ground, so no boundary a user needs relies on a hairline. The site's `#D5D7DA` field edge (1.6 : 1) is not used.

## Sources and licences

- **Colour, radius and type values:** office.eu's live site CSS, `https://office.eu/_next/static/chunks/0nt6cdmfhke65.css`, and the workplace shell CSS, `https://app.office.eu/web/assets/index-CaetU_oA.css`, both read on 12 December 2026. The site is a Next.js and Tailwind build with Untitled UI greys and blues plus three brand tokens (`brand-navy`, `brand-blue`, `brand-teal`, `brand-bg`); the values are taken verbatim. The custom properties file is Conduction-made (EUPL-1.2); the brand remains Office EU's.
- **Logos:** `../logos/`, verbatim copies of `https://office.eu/icons/office-eu-logo.svg` (`logo.svg`, navy), `https://office.eu/icons/office-footer-logo.svg` (`logo-wit.svg`, white with the yellow tag) and `https://office.eu/icons/office-eu-product.svg` (`emblem.svg` and `emblem-wit.svg`, the tag alone, 40 by 40). `emblem-grijs.svg` is the mark recoloured `#717680` with white letters. The favicon `https://office.eu/icon.png` is the same mark in navy. Copyright EUfforic Europe B.V.; used with permission as a partner.
- **Typeface:** Montserrat (SIL Open Font License 1.1, Google Fonts), the typeface office.eu serves itself (`@font-face Montserrat` 300 to 600 in its CSS), so no substitute is needed.
- **Product tiles:** the seven app colours of the site's suite row, `/icons/eu-*.svg`: calendar `#AA0059`, spreadsheet `#7D4E24`, email `#02A324`, talk `#0034AA`, drive `#C11605`, docs `#491C84`, presentation `#00979E`. Drawn as flat squares on the boards; the site's own icons are not copied.
- **Facts on the boards:** Office EU is built on Nextcloud Hub (office.eu/partners), is run by EUfforic Europe B.V., Doctor Kuyperstraat 10, 2514 BB The Hague, KvK 98746243 (site footer), won the Computable Award 2026 for tech start-up (office.eu/media), and migrates from Microsoft 365 and Google Workspace through an audriga-backed self-service flow (office.eu/migration). EU Drive is live; EU Docs, EU Spreadsheet, EU Presentation, EU Calendar, EU Talk and EU Email are announced. All customers, people, numbers and amounts on the boards are fictional.
