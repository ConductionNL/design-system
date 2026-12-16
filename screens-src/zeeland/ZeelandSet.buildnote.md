# Build note: the Zeeland token set for thematiq

For the thematiq lane. Source of truth for the boards: `screens-src/zeeland/`. Research with every measurement and link: `~/memcap-work/brand-research/zeeland/REPORT.md`.

## Permission

The province allows Conduction to use the house style, logo and lijnenspel (Ruben, 16 Dec 2026). The logo file is the province's own SVG (`logos/logo.svg`, paths verbatim from zeeland.nl); the set ships it. Ship a `zeeland.LICENSE.md` in the Zuid-Holland wording: copyright Provincie Zeeland on logo and house style, use by the province and its environments, fonts need their own licence, team Communicatie decides on other uses. The coat of arms stays out: the stijlwijzer does not use it.

## Palette as tokens

Six colours from the Beknopte huisstijlwijzer (May 2025), plus the greys zeeland.nl draws with.

| nldesign token | value | name | AA |
|---|---|---|---|
| `--nldesign-color-primary` | `#c2004b` | meekrap licht | white on it 6.18:1 |
| `--nldesign-color-primary-hover` | `#9d0318` | meekrap donker | white on it 8.54:1 |
| `--nldesign-color-primary-light` | `#fbe9ef` | meekrap tint | `#9d0318` on it 7.32:1 |
| `--nldesign-color-primary-light-text` | `#9d0318` | | |
| `--nldesign-color-text` | `#3d4853` | zee donker | on white 9.33:1, on `#eff1f4` 8.25:1 |
| `--nldesign-color-text-muted` | `#53606e` | | on white 6.22:1, on `#eff1f4` 5.5:1 |
| `--nldesign-color-link` | `#4f5f7a` | zee licht (guide value) | on white 6.46:1, on `#eff1f4` 5.71:1 |
| `--nldesign-color-link-hover` | `#3d4853` | | |
| `--nldesign-color-header-background` | `#eff1f4` | zee-grijs | header text `#3d4853` 8.25:1 |
| `--nldesign-color-header-text` | `#3d4853` | | |
| `--nldesign-color-background-hover` | `#eff1f4` | | |
| `--nldesign-color-background-dark` | `#f5f6f8` | page ground | |
| `--nldesign-color-border` | `#ced5dd` | | |
| `--nldesign-color-border-dark` | `#6b7a8a` | field edge | 4.3:1 on white |
| `--nldesign-color-focus` | `#3d4853` | | ring 2 px plus 4 px white halo |
| land (secondary chips) | `#6d6152` / `#82755a` | land donker / licht | `#6d6152` on white 6.03:1; `#82755a` large text only (4.52:1) |

Keep out: the site's `#0094f0` link blue (3.23:1 on white) and the web's `#5c748d` zee licht (4.28:1 on the ground); the guide's `#4f5f7a` replaces both. Meekrap is never text on zee donker (1.51:1).

Dark mode (`css/tokens/dark/zeeland.css`): ground `#1f262d`, panel and header `#3d4853`, cards `#2b333c`, lines `#4b5663`, text `#e6eaee` (12.65:1), muted `#b8c2cc` (8.47:1), link `#9fb3c8` (7.1:1), the meekrap accent as `#f08aa8` (6.48:1 on the ground, text size only). The primary button in dark mode is white with a meekrap label (6.18:1); lifted meekrap on the dark ground does not reach 4.5:1.

## Type

- Family: `'Barlow', 'DIN Next LT Pro', system-ui, sans-serif`. Barlow (SIL OFL 1.1) is on fontsource with 9 weights; the boards use 400, 500, 600, 700. Headings 700, letter-spacing -0.01em, line-height 1.15. Body 15 to 17 px, line-height 1.5.
- `token-sets.json` font block, the Zuid-Holland pattern: `{ "family": "DIN Next LT Pro", "selfHosted": false, "licence": "proprietary", "licenceHolder": "Monotype", "action": "upload", "note": "zeeland.nl serves DINWebPro under a foundry licence the province cannot pass on. Thematiq self-hosts Barlow as the open stand-in until an administrator uploads the licensed WOFF2 under Custom fonts." }`
- The stencil display face (PF DIN Stencil) has no libre twin; the workplace does not need it.

## Metadata for token-sets.json

`id: zeeland`, `name: Provincie Zeeland`, `design_system: nldesign`, `theming: { primary_color: "#c2004b", background_color: "#f5f6f8", logo: "img/logos/zeeland.svg", logo_dark: "img/logos/zeeland-dark.svg", favicon: "img/logos/zeeland-emblem.svg" }`, `layout: { workplace_layout: "light", header_style: "workplace", brand_stripe: true, brand_stripe_edge: "bottom", navigation_width: 264, navigation_active_style: "rail" }`. Logos: `logos/logo.svg` (colour), `logos/logo-wit.svg` (all white, for the dark header), `logos/logo-donker.svg` (white wordmark, meekrap lion, for a dark panel that keeps the red), `logos/emblem*.svg` (the lion alone). Clear space half the lion's width; minimum height in the bar 36 px.

Login copy: title "Inloggen op de werkplek" / "Sign in to the workplace"; subtitle "Voor medewerkers van de provincie. Log in met je werkaccount, dan sta je direct in je dossiers en Statenstukken."; SSO label "Inloggen met je werkaccount"; SSO hint "Eenmalig inloggen via het inlogsysteem van de provincie, met je pas of je telefoon."; eyebrow "Luctor et emergo".

## What the login needs as CSS

Board: `SignIn.dc.html` (light, Getij) and `SignInDark.dc.html` (dark, Kering).

1. Two columns: brand panel `minmax(0,1fr)`, form column 600 px on white (dark: `#1f262d`). The form never animates.
2. Brand panel light: ground `#eff1f4`, right border `#ced5dd`, padding 56/64 px; logo 236 x 70; eyebrow 13 px uppercase 0.14em in `#4f5f7a`; headline 40/700 in `#3d4853`; two white KPI cards. Bottom 300 px: the tide (below).
3. The tide (`Tide.dc.html`): five cubic-curve wave paths in one SVG, `stroke #4f5f7a`, width 2, opacity 0.75, each `animation: zl-tide 12s ease-in-out infinite` with delays 0, -2.4, -4.8, -7.2, -9.6 s; keyframes `translateY(4px) -> translateY(-4px) -> translateY(4px)` with opacity +0.15 at mid. `prefers-reduced-motion: reduce` sets `animation: none; transform: none`. Transform and opacity only.
4. Brand panel dark: `#3d4853`; 62 `span` piers 6 px wide, heights 38/44/34 %, white at opacity 0.18, `justify-content: space-between`; a 1 px white horizon at `top: 62%` opacity 0.35; one sweep `div` 40 % wide with a transparent-white-transparent gradient at 0.14, `animation: zd-sweep 20s linear infinite` with keyframes `0% translateX(-100%) / 10% translateX(250%) / 100% translateX(250%)` (a 2 s pass, 18 s rest). Reduced motion parks it at `translateX(100%)`.
5. Controls: fields 48 px, radius 4, edge `#6b7a8a` (dark: `#8fa3b8` on `#2b333c`); primary button meekrap with white label (dark: white with meekrap label); secondary outlined `#4f5f7a` (dark: outlined `#b8c2cc`, text `#e6eaee`); focus `outline: 2px solid #3d4853; outline-offset: 2px; box-shadow: 0 0 0 4px #ffffff` (dark: white ring, `#1f262d` halo). Checkbox 24 x 24, `accent-color` meekrap.
6. Phone (`SignInPhone.dc.html`, 390 px): the brand panel becomes a 200 px band on top with the logo at 176 x 52 and four tide lines; everything else stacks.

## What Today needs as CSS

Board: `LpToday.dc.html` and `LpTodayDark.dc.html`.

1. Top bar 64 px on `#eff1f4` (dark `#3d4853`), logo 128 x 38, nav items 16/600 with a 3 px meekrap rail under the active one (`box-shadow: inset 0 -3px 0 #c2004b`; dark: white), search field 280 px, button Nieuw, round avatar 40 px in zee donker.
2. Greeting band on white (dark `#2b333c`) with the tide at 50 % opacity in the right 420 px, `aria-hidden`; date line in muted, h1 36/700, one summary sentence, two buttons.
3. Cards: white (dark `#2b333c`), border `#ced5dd` (dark `#4b5663`), radius 8, header 17/700. KPI value 32/700 with the problem part after it in `#9d0318` (dark `#f08aa8`). Rows 15 px, hover `#eff1f4`. Chips 24 px tall, radius 999: neutral `#e3e7ec`/`#2b333c`, red `#fbe9ef`/`#9d0318`, land `#f0ece6`/`#6d6152`. Agenda rows with a 3 px left bar in `#4f5f7a`, the running one in meekrap.
4. One motion on load: `.zl-in { animation: zl-in 320ms cubic-bezier(0.2,0,0,1) both }` from `opacity 0; translateY(8px)`, delays 50 ms per KPI and 200 to 350 ms per grid card; `prefers-reduced-motion` turns it off. Nothing loops on a work page.
5. WCAG 2.5.8: every link outside running text is at least 24 px (`:where(a:not(p a)) { min-height: 24px; min-width: 24px }`).

## Gate

Each board light and dark: axe clean on wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa; no target under 24 px except inline sentence links. The PR body carries the lines.
