# The Conduction set

Conduction's own house style as boards: the flagship behind `?ds=conduction`, the default of the gallery. Lane A (12 Dec 2026) drew the parts, the component sheet, the app shell and the public landing page. Lane B draws the client portal and the internal boards on the parts below. The token record and the AA table are in [`tokens/README.md`](tokens/README.md).

## Parts you import

| part | `dc-import` | props | what it is |
|---|---|---|---|
| `Header` | `<dc-import name="Header" app="dossiq" active="Dossiq" hint-size="100%,64px"></dc-import>` | `app` (dossiq, pipelinq, launchpad, files, portaliq, openregister, opencatalogi, or any label), `active` (the pinned app that carries the white underline), `create` (`uit` hides the orange New button), `menu="open"` (highlights the app menu button), `user`, `initials`, `role`, `notifications`, `placeholder` | the cobalt workspace top bar, 64 px: white emblem, mono organisation line (`data-sc-org`, filled by the chosen system), app name, app menu, pinned apps, search, the one orange (New), notifications with a hex counter, the account with a hex avatar, a hex mesh at the right |
| `Sidebar` | `<dc-import name="Sidebar" app="dossiq" active="Mijn zaken" hint-size="264px,836px"></dc-import>` inside a `flex: 0 0 264px` column | `app` (dossiq, pipelinq; add an entry in `APPS` for another app), `active` (label of the current row, or `Instellingen`) | the white 264 px sidebar: primary button, groups with mono eyebrows, the selected row on cobalt-100 with a straight 3 px rail, counters, My views with hex bullets, a hex divider, Help and Settings. Give the host column `min-height: 100%` so it stretches |
| `SiteHeader` | `<dc-import name="SiteHeader" active="Apps" cta="Installeer" hint-size="100%,81px"></dc-import>` | `active` (menu label), `cta` (button text), `login` (text of the sign-in link, default `Inloggen`) | the white site header: emblem, wordmark (`data-sc-logo`, swapped per system), five menu items, NL/EN, the sign-in link to Mijn Conduction (`PtSignIn`), one cobalt button |
| `Hero` | `<dc-import name="Hero" title="..." title2="..." lede="..." primary="..." secondary="..." eyebrow="..." hint-size="100%,620px"></dc-import>` | every text is a prop; the ring of six app hexes around the white emblem is fixed | the cobalt hero: mesh on the right half, orange hex bullet eyebrow, two-line title, orange primary CTA (the sanctioned exception on cobalt), white ghost CTA, three key figures |
| `SiteFooter` | `<dc-import name="SiteFooter" hint-size="100%,420px"></dc-import>` | none | the footer as a `<div role="contentinfo">` (theme.js replaces every `<footer>`): cobalt-900 ground, mesh at the right, white emblem and wordmark, four columns, social buttons, two ISO hexes, the legal line in mono |

Lane B (12 Dec 2026) added two portal parts on the same rules:

| part | `dc-import` | props | what it is |
|---|---|---|---|
| `PtHeader` | `<dc-import name="PtHeader" active="Tickets" hint-size="100%,73px"></dc-import>` | `active` (Overzicht, Tickets, Documenten, Berichten, Omgeving, Team), `user`, `initials`, `org`, `notifications` | the white 72 px head of Mijn Conduction: emblem, mono organisation line (`data-sc-org`), the portal name, six menu items with kobalt counters, notifications with a hex counter, Help, the customer's account with a kobalt hex avatar |
| `PtFooter` | `<dc-import name="PtFooter" hint-size="100%,73px"></dc-import>` | none | the white portal foot as a `<div role="contentinfo">`: grey emblem, five links, the system status with a forest hex, the legal line in mono |

The dashboard hero (12 Dec 2026, the Conduction answer to the Common Ground "Vandaag eerst" panel):

| part | `dc-import` | props | what it is |
|---|---|---|---|
| `TodayFirst` | `<dc-import name="TodayFirst" date="..." name-of="Noor" summary="..." primary="..." primary-href="Shell.dc.html" secondary="..." items="{{ first }}" hint-size="100%,272px"></dc-import>` | `date` (eyebrow), `greeting` (default `Goedemorgen`), `name-of` (the first name; `name` is reserved by `dc-import`), `summary` (one sentence built from counts), `primary` + `primary-href`, `secondary` + `secondary-href`, `label` (card title, default `Vandaag eerst`), `items` (a list of up to three `{title, ref, href, severity}`; `severity` is `urgent`, `normal` or `low`) | the cobalt panel a dashboard opens with: mono date with an orange hex bullet, 32 px greeting, the summary on cobalt-100, the orange primary button and a white ghost button, the hex mesh in the corner, and at the right the white card with up to three priorities, each a pointy-top hex number (urgent orange, normal cobalt, low cobalt-100), the title and a reference or time in mono. Under 720 px it stacks |

The notifications panel (13 Dec 2026, what opens under the bell in `Header`):

| part | `dc-import` | props | what it is |
|---|---|---|---|
| `Notifications` | `<dc-import name="Notifications" state="mixed" hover="2" notch="160px" hint-size="408px,780px"></dc-import>` inside `position: absolute; right: 120px; top: 72px` under a `Header` with `bell="open"` | `state` (`mixed`, `voor-jou`, `empty`, `loading`), `filter` (`Alles`, `Ongelezen`, `Voor jou`; defaults from the state), `hover` and `focus` (1-based row drawn in that state, `0` for none), `sheet="ja"` (the phone: full width, no notch, the dismiss always visible, the time folded into the meta line), `notch` (distance of the hex pointer from the right edge; the bell's centre sits 287 px from the right of a 1440 header), `width` (default 408 px) | the white panel with a hex pointer: title, the unread count in mono and Alles gelezen, three pill filters with mono counts, day separators Vandaag and Eerder with a hairline and a count, rows of a 14 px marker column (coral-600 hex when unread, the row's one orange), the app's 36x41 cobalt hex icon (a group shows a cobalt-100 hex stacked behind it), one sentence (who in bold, then what), a quote on a mention, app and reference in mono, the time short in mono (12 min, 2 u, gisteren, 2 d), an inline button only when the app offers one, otherwise the whole row is the link. A mention or assignment to you sits on cobalt-50 with the straight 3 px rail and a 700 title. Hover and focus: cobalt-100, the time hides and the dismiss cross appears; the muted meta goes cobalt-700 there (cobalt-400 on cobalt-100 fails AA). The foot: Meldingen instellen and Wis gelezen. Empty: the three hexes and Je bent bij; loading: four quiet rows that breathe in 1.4 s |

`Header` takes `bell="open"` (the bell pressed on cobalt-600, `aria-expanded`) and hides its white hex counter when `notifications` is `0`. `NotificationsOpen`, `NotificationsVoorJou`, `NotificationsEmpty` and `NotificationsLoading` show the panel under the bar at 1440; `NotificationsPhone` is the 390 px sheet under a compact bar.

A portal page is `PtHeader`, a white title bar (`cn-wrap` of 1280 px, eyebrow with hex bullet, 32 px h1, one-line lede, the actions at the right, tabs when the page has views), the content on cobalt-50 as a grid of `1fr` plus a 340 to 380 px column of cards, then `PtFooter`. `PtHome.dc.html` is the one page with a kobalt head band (mesh at the right, the orange CTA) and key figures hanging over its edge. Block 11 of `Components.dc.html` holds the parts these boards added: key figure, step bar, agreement bar, timeline, conversation bubble, availability per day and the app tile. An internal board imports `Header` and `Sidebar` like `Shell`; `LpToday.dc.html` is the dashboard without a sidebar, `PqCustomer.dc.html` the Pipelinq customer page, `FirstRun.dc.html` the empty workspace. `SignIn.dc.html` is the staff login of the workplace (Nextcloud's login, themed by thematiq conduction-new): the cobalt panel with mesh and the six app hexes round the emblem, the white form with Nextcloud's own fields, and below it the error state, the 390 px view and the dark-mode note.

`Shell.dc.html` shows Header and Sidebar around a page (eyebrow with hex bullet, title, actions, tabs, table with hex status and hex avatars, the selected row with rail, a team card, an empty state). Copy its `<main>` skeleton and its `<style>` block for an internal board.

## The shell is full width (13 Dec 2026)

Ruben, reviewing the Conduction demo on Nextcloud 34: "we are working in a well; Cunningham, which we base on, is full width". The boards never drew the well, and from this date that is a stated rule, not an accident of drawing. The shell is the La Suite shell: under the 64 px cobalt bar the 264 px white sidebar and the content on cobalt-50 sit flush against the window, with no outer margin and no rounded app container. Grids and tables take the full width of `<main>` (padding 28 px above, 32 px at the sides, 40 px below); the page scrolls, never a box inside it. Cards keep their radius of 10; the container around them has none. Block 15 of `Components.dc.html` draws the well next to the full-bleed shell for thematiq. In the theme this is `--body-container-margin: 0` and `--body-container-radius: 0` on `body:not(#body-login)`, the way the baarn set and the La Suite system already do it; thematiq has no named layout option for it yet.

The Sidebar's primary button (the one `Nieuwe zaak` or `Nieuw contactmoment`) sits 16 px under the bar, is exactly as wide as the rows (12 px from the sidebar's edge on both sides, the same inset as a row), 44 px tall with radius 6, and has 24 px of air under it. Ruben's live review found it edge to edge and touching the top; that is the theme, not the board.

## Dialogen (13 Dec 2026)

`Dialog.dc.html` shows the Conduction dialog in context: the `Steun Pipelinq` note of `CnSupportDialog` over the Pipelinq page Organisaties. Block 14 of `Components.dc.html` holds the parts and a 480 px confirmation. The rules:

- **Backdrop:** one layer of cobalt-900 `#0a172f` with `opacity: 0.6`. Opacity on a solid layer is the kit's way (the ambient hexes dim the same way); an rgba fill is not. Over cobalt-50 the dimmed ground measures `#656f7f`, over white `#6c7482`.
- **Card:** white, radius 10, a cobalt-200 hairline (cobalt-100 in the rendered system), no shadow. Widths 480 (confirmation), 640 (form, the board), 960 (wide). Head `24/28/0`, body `20/28/24`, foot `16/28/20` with a hairline above it. The body scrolls inside the card; the page never does.
- **Head:** optional mono eyebrow with the orange hex bullet (the component's one orange), Figtree 700 title of 24 px (22 in a confirmation), one line of muted explanation.
- **Close button:** a 36 px square with radius 6, no fill at rest, a 20 px cross drawn with a 2 px round-capped stroke in cobalt-700; hover cobalt-50 with the cross in cobalt, active cobalt-100, focus the kit's ring (KNVB outline, cobalt-900 halo) on the same 6 px corners. It is a square and not a hex on purpose: a hex is cut with `clip-path`, which also cuts any outline, so a hex close button would need a second hex behind it to show focus. The kit reserves hexes for identity (avatars, bullets, counters, app icons) and gives every control radius 6, so the close button follows the controls and its ring is the same even ring every other button has.
- **Foot:** the primary button at the right, a secondary next to it, tertiary (ghost) actions at the left. Under 720 px the card takes the full width with 12 px inset and the buttons stack, the primary on top. `Landing.dc.html` shows SiteHeader, Hero and SiteFooter around the public page; copy its section rhythm (80 px sections, `cn-wrap` of 1280 px, eyebrow + 40 px h2) for a portal board. `Components.dc.html` is the sheet to copy any single element from.

The portal has two customers on the same parts: `PtHome` is the overview of a municipality's information manager (Gemeente Zuiddrecht, environment hosted by Conduction, a consultant and an account manager), `PtHomeMkb` the overview of the IT lead of a 62-person engineering firm (Veldhuis Engineering) that hosts Nextcloud itself, installs the apps from the app store and has a light support contract with hours per month. Same `PtHeader` and `PtFooter`; the difference is in the content and the tone, not in the look. The customer's name is plain text, never `data-sc-org`: that attribute carries the provider's name (Conduction), which `theme.js` swaps per system.

## The rules, short

- **Colours are literals from `tokens/README.md`.** The flattener turns each into its `--sc-*` role (`CONDUCTION_ROLES` in `scripts/screens/flatten.py`), so a board follows `?ds=`. Use `#21468b` for anything that acts, `#1b3a75` for its hover and for the mesh on cobalt, `#dce3f0` for the selected row and the hex avatar, `#eef2f8` for the workspace ground, `#b6c2dd` for every hairline (rendered cobalt-100 in this system), `#8095bd` for a field's edge, `#0a172f` titles, `#152d5c` text, `#4d69a4` muted. Status colours and the two partner fills stay as they are.
- **One orange per component.** `#c64e0b` for orange text and buttons, `#f36c21` only as the hex bullet (a shape). On a cobalt surface the icon hex and the primary CTA both go orange, nothing else does.
- **Hexes are pointy-top, never rotated,** `clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%)`, height = width / 0.866. Sizes in use: bullet 12x14, dot 10x12, avatar 28x32 / 36x41 / 48x55, app icon 48x55 / 56x64, logo cell 128x148 / 132x152. A background is an SVG `<pattern>` of `<polygon>` outlines (copy the `cn-mesh-*` block from Hero and give the pattern a new id per part), never a radial gradient, never rgba.
- **Radii:** 6 px on controls, 10 px on cards and panels, pills for chips and counters. A coloured rail is a straight 3 px inset shadow and the carrier squares that side.
- **Active tab or menu item:** a straight 3 px line with square ends, `box-shadow: inset 0 -3px 0` (cobalt on white, white on cobalt). The carrier squares the side the line is on: a pinned app in `Header` has `border-radius: 6px 6px 0 0` when it is current, a tab or site menu item has no radius at all. A line never bends round a rounded corner, and a `::after` bar is not the kit's way.
- **Type:** Figtree 700 for headings (−0.02 em), 600 for labels and buttons, 400 for text. IBM Plex Mono 500 at 11–12 px, uppercase via CSS, 0.08 em, for eyebrows, table headers, ids and key figures.
- **Logos on white.** A partner or client mark sits on a white hex or tile; only the Conduction emblem may sit on a cobalt one.
- **Copy:** `je`, sentence case, under 16 words, no em-dashes. Both languages: run `python3 scripts/screens/i18n.py extract --app conduction` after a board changes and fill the English in `preview/screens/i18n/en/conduction-<Board>.json`.

## Beweging (motion)

Block 13 of `Components.dc.html` shows the three tempos. Only solid shapes move (opacity and transform), never a gradient, never rgba, never the text someone is reading. Under `prefers-reduced-motion: reduce` every animation and transition is off and the hover transform is `none`.

| token | value | easing | what moves |
|---|---|---|---|
| `motion-fast` | 160 ms | `cubic-bezier(0.2, 0, 0, 1)` | hover: a KPI tile lifts 2 px (`translateY(-2px)`) and its hairline goes cobalt-300 `#8095bd`; the hex number in a `TodayFirst` row lifts 2 px; a row's background and a link's colour change |
| `motion-enter` | 320 ms | `cubic-bezier(0.2, 0, 0, 1)` | entrance, once per page load, `animation-fill-mode: both`: from `opacity: 0; translateY(8px)` (tiles and widget cards) or `translateY(6px)` (`TodayFirst` rows) |
| `motion-stagger` | 50 ms per tile, 70 ms per `TodayFirst` row | | `animation-delay` by position: KPI tiles 0 to 150 ms, widget cards 200 to 550 ms, the three priorities 0, 70, 140 ms |
| `motion-ambient` | 9 s loop, `infinite` | `ease-in-out` | the three solid hexes in the `TodayFirst` mesh: `opacity 1 → 0.45 → 1` and `translateY 0 → -6px → 0`, delays 0, -3 s, -6 s so they never move together. `transform-box: fill-box; transform-origin: center` on the SVG polygon. The hex outlines of the pattern stay still |

The notifications panel uses the same tokens: it enters in `motion-enter` from `opacity: 0; translateY(-8px)` (from above, because it hangs from the bell), its rows follow with `motion-stagger` 50 ms from `translateY(-6px)`, and the coral unread hex lands last with `motion-fast` from `scale(0)`, 320 ms after the row. A new arrival while the panel is open enters the same way at the top of Vandaag. The loading rows breathe `opacity 1 → 0.55 → 1` in 1.4 s, 140 ms apart. Hover (ground, cross, chips) is `motion-fast`. Under reduced motion everything is still.

Not animated: the `Header` mesh (text sits on it), the Sidebar, tables, anything with a counter. A widget card (`section.cn-card`) only darkens its hairline on hover; it does not lift, because its rows are what the user reads.

## Overdracht via link (14 Dec 2026)

Ruben: "sending users their password is often our first visiting card, so that page should feel very professional." The row `rowCnLink` draws the keepiq handover for a client **without** a portal account, on the same parts and in the same language as the portal row above it, so link and portal are one product. The states are the ones keepiq has or can have without a new security model: one server-mediated release (ADR-008 exception), an optional passphrase, expiry, a view count of one, revoke and the audit log. No end-to-end claims.

| board | what it is |
|---|---|
| `CnKqShareMail` | the mail in a mail client frame: verified sender, cobalt head with the white emblem, who sends what for which environment, never the value, one button, until when and how often, that the passphrase comes by phone, three lines to check it is really Conduction, the signature, the cobalt-900 foot with KVK |
| `CnKqLinkOpen` | the public page before the reveal: the band, the title bar with sender, secret, type, recipient and the steps lezen, tonen, bevestigen; the note; the card Eén keer tonen with the passphrase field and Toon; at the right Zo blijft het veilig, Zo weet je dat dit van Conduction is and Hulp nodig |
| `CnKqLinkPassphraseWrong` | the same page with the field in error and the attempts left |
| `CnKqLinkReveal` | the reveal, identical to `PtCredentialReveal`: the cobalt-900 banner, the countdown, the fields in mono with a copy button, Verberg nu, the confirmation |
| `CnKqLinkDone`, `CnKqLinkExpired` | confirmed; and the link that is already shown, expired or revoked, with the three reasons, how to ask for a new one and the log as Conduction sees it |
| `CnKqLinkOpenPhone`, `CnKqLinkRevealPhone` | the two recipient boards at 390 px |
| `CnKqShareCreate`, `CnKqShareSent` | the staff side in the shell: the 1040 px dialog over the keepiq secret page with the Pipelinq contact, the fields that go along, expiry, the passphrase and how it is passed, the note and a live preview of mail and page; then the page with the status chain verstuurd, geopend, getoond, bevestigd, remind, send again and revoke, and the log |

All seven recipient boards are one part:

| part | `dc-import` | props | what it is |
|---|---|---|---|
| `KqLinkPage` | `<dc-import name="KqLinkPage" state="open" hint-size="100%,1180px"></dc-import>` in a flex column with `min-height` | `state` (`open`, `wrong`, `reveal`, `done`, `gone`), `phone="ja"` (390 px: the band 56 px without mesh, title and steps stacked, one column, full-width buttons) | the whole public page: the cobalt band (`data-sc-header="app"`, emblem, `data-sc-org`, Toegangsgegeven voor jou, the lock, one white ghost button to Mijn Conduction, mesh at the right only), the white title bar, the content grid of `1fr` plus 380 px on cobalt-50 in a 1200 px wrap, the foot as a `<div role="contentinfo">` with the grey emblem, four links, the status and the KVK line |

Rules this row adds, all on the tokens above: the passphrase field is IBM Plex Mono 500 at 17 px with 0.04 em so a read-out phrase is easy to check; the one-time marker is a cobalt-900 hex with a mono 1; the status chain reuses the step bar's hexes (done forest, now cobalt, later cobalt-100); the mail is 600 px, Figtree with Helvetica as fallback, needs no image but the emblem, and its button is a link. Block 17 of `Components.dc.html` has the parts. The public page lives on `mijn.conduction.nl`, the same host as the portal, so the trust line "the address starts with https://mijn.conduction.nl/" holds for both channels. The passphrase never appears in the mail or on the page; staff read it out by phone and log that they did.

## Register a new board

Add it to `canvas.json` (`rows`, `boards` with title and size, `notes.cap_<Board>`), build it with `python3 scripts/screens/build.py --only conduction-<Board>`, render it headless and look at it, then commit the source with `preview/screens/boards/conduction-<Board>.html`, the thumb, `screens.json` and `heights.json`.
