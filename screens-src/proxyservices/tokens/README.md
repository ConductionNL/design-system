# Proxy token set

The house style of **Proxy Services B.V.** (proxy.nl, Rotterdam) for the Conduction and Proxy environments and the client portal Mijn Proxy. The boards under `screens-src/proxyservices/` draw it; the gallery picker offers it as `?ds=proxyservices` (`preview/screens/design-systems.json`).

| file | one line |
|---|---|
| `proxyservices.css` | Proxy black for every action, Proxy orange as the signal and the primary button, the proxy.nl greys, Poppins, square corners, 12 Dec 2026 |

The file is plain CSS custom properties (`--px-*`), light on `:root` and dark under `:root[data-theme="dark"]`. It is the record of the design; a thematiq set `proxyservices` follows this record.

## Who Proxy is

Proxy Services B.V., Delftweg 128, 3043 NB Rotterdam, KvK 27317039, founded 1997 by Erik de Rijk, Irmgard Helsdingen and Marco van der Kolk; a second office at Ekkersrijt 4006, Son en Breugel. About 64 FTE. Sister companies Proxy Managed Services B.V. (KvK 64105180), Proxy Flex B.V. and Proxy Platform B.V. Enterprise IT, open source and cloud technology specialist: the Proxy Platform (Managed Kubernetes, Managed Nextcloud, Managed Databases), Managed Services and IT professionals. ISO 27001, ISO 9001 and NEN 7510. Partners Red Hat, SUSE, EDB, NGINX, IBM, Bareos and Frank. Listed on nextcloud.com/partners as Proxy Managed Services, a one-stop shop for managed Nextcloud. Sources: https://www.proxy.nl/nl/contact, https://www.proxy.nl/nl/geschiedenis, https://www.proxy.nl/nl/over-ons, https://www.liza.nl/en/27317039/proxy-services, https://nextcloud.com/partners/.

## What the style is

proxy.nl is white with black type, one orange, square buttons and a lot of air. The boards keep that and add what a workplace needs:

- **Proxy black `#1e1e1e`** is the action colour: buttons, links, headings, the selected row's text and straight 3 px rail. Hover goes to **Proxy night `#0e2431`**, the bar colour from proxy.nl's own CSS. On proxy.nl the dark button inverts on hover (white with a 2 px black border); the component sheet keeps that for the two site buttons.
- **Proxy orange `#fa3200`** is the signal and the primary button. White on it fails (3.8:1), so the orange button carries **black `#000000`** text (5.5:1), exactly as proxy.nl's `home-v2.css` comments. As text it is **`#b82500`** (6.4:1 on white). Orange is never a surface.
- **The flame.** The `o` of the wordmark is the mark: a flame, traced from the logo. It is the emblem in the header, the app menu and the sign-in page, the bullet of a list (proxy.nl's `.opsom:before` is orange), and the loading mark.
- **The flame line.** A straight 3 px line under every header: 72 px orange, then black to the edge. Two solid blocks, no gradient. It also closes the sign-in card and the portal footer.
- **Geometry:** controls and cards square (proxy.nl's buttons have no radius). Tags, counters and avatars are pills. Buttons have a 2 px border, filled or not, so a filled and an outlined button are the same size.
- **Type:** Poppins, 400 for text, 500 for labels and navigation, 600 for headings and buttons (proxy.nl's weight for buttons). Sizes 13, 14, 15, 16, 18, 20; headings 40, 32, 24, 20. Poppins is wide, so line-height stays 1.5 and titles 1.15.
- **Neutrals** are proxy.nl's: `#333333` text, `#62717a` secondary, `#dcdcdc` line, `#efefef` grey, with `#f5f5f5` as the page ground.
- **Dark:** the ground is Proxy black `#1e1e1e`, cards `#2a2a2a`, text `#f1f1f1`, muted `#a7a7a7`, orange text `#ff6a3d`, the orange button unchanged with black text.

## Contrast (WCAG 2.x)

| pair | ratio |
|---|---|
| white on Proxy black `#1e1e1e` | 16.7 : 1 |
| Proxy black on the ground `#f5f5f5` / on the grey `#efefef` | 15.3 / 14.5 : 1 |
| white on Proxy night `#0e2431` | 16.0 : 1 |
| black `#000000` on the orange button `#fa3200` | 5.5 : 1 |
| orange text `#b82500` on white / ground / grey / tint `#fff1ec` | 6.4 / 5.8 / 5.5 / 5.8 : 1 |
| orange `#fa3200` as a UI edge or icon on white | 3.8 : 1 (UI, 3:1 needed) |
| ink `#232323` on white | 15.7 : 1 |
| text `#333333` on white / on the grey | 12.6 / 11.0 : 1 |
| muted `#62717a` on white / on the ground `#f5f5f5` | 5.1 / 4.6 : 1 |
| field edge `#6f7a84` on white | 4.4 : 1 |
| status text ok `#1e6b2a` on `#e7f3ea`, warn `#7a4f00` on `#fff4de`, error `#a30000` on `#fcedec`, info `#185a8a` on `#e3eef7` | 5.8 / 6.5 / 7.2 / 6.2 : 1 |
| dark: text `#f1f1f1` on `#1e1e1e` / `#2a2a2a` | 15.3 / 13.2 : 1 |
| dark: muted `#a7a7a7` on `#1e1e1e` | 6.9 : 1 |
| dark: orange text `#ff6a3d` on `#1e1e1e` / `#2a2a2a` | 5.9 / 5.0 : 1 |
| dark: orange `#fa3200` as an edge on `#1e1e1e` | 4.4 : 1 (UI) |

Muted `#62717a` is not used on the grey `#efefef` (4.4:1): there the text is `#333333`. The hairline `#dcdcdc` on white (1.4:1) is decorative; every control also has a 2 px border or a filled ground.

## Sources and licences

- **Colours and geometry:** read from the live CSS on 12 Dec 2026: `https://www.proxy.nl/assets/css/styles.css` (`--orange: #fa3200`, `--black: #1e1e1e`, `#dcdcdc`, `#efefef`, `#62717a`, `#333`, `#0e2431`, `.button-primary` and `.button-secondary` with `padding: 10px 16px; border: 2px solid`, inverting on hover, `.tag.text-orange`, `.opsom:before`) and `https://www.proxy.nl/assets/css/home-v2.css` (the hero button's `#000` text with the comment that `#000` on orange reaches 5.52:1).
- **Typeface:** Poppins, from `https://www.proxy.nl/assets/css/fonts.css` (self-hosted Google Fonts files). SIL Open Font License 1.1 (Indian Type Foundry), served here from Google Fonts at 400, 500 and 600.
- **Logo:** `../logos/`, traced from `https://www.proxy.nl/assets/img/Proxy_Logo_RGB.png` (the only logo file proxy.nl serves; 6668 x 1870 px, two flat colours `#1e1e1e` and `#fa3200`). `logo.svg` and `logo-wit.svg` are the wordmark; `emblem*.svg` the flame alone in a 48 px box. The name, wordmark and flame belong to Proxy Services B.V. and are used with Proxy's permission for the Conduction and Proxy environments and the client portal (Ruben, 12 Dec 2026). Nothing else of proxy.nl is reused: no code, icons or photos.
- **Not Proxy's:** the customers (Zorggroep Linde, Waterschap De Rietlanden, Hogeschool Westland), the people and every number on the boards are fictional.
