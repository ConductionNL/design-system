# Office EU: the label line

The graphic concept behind the signature sign-in (`SignInSignature`, `SignInSignaturePhone`, their dark twins) and the item shape (`ItemShape`, `ItemShapeDark`) that replaces the Conduction hexagon everywhere in the Office EU set. Written 18 December 2026, before the boards.

## The idea

Office EU's wordmark is a sentence: the word "Office", then a yellow label that says "EU". The label is a tag with a round notch on its left edge, the hole a string goes through. Office EU puts that tag on everything it offers: a file in EU Drive, a document, a sheet, a slide deck, a mail, an appointment, a call. The promise of the product is the label: whatever you make here is made, stored and kept in the EU. So the concept is **the label line**: a navy band across the top of the page, the edge of a folder, with the seven products hanging on that edge as coloured tabs, at the end of the line, where the brand's tag line already ends in a yellow block, the yellow EU tag itself, and below the edge the desk, where small tags lie at several depths around the card. Read left to right the page says what the wordmark says: Office, then EU.

It is Office EU's and nobody else's for three reasons. The shape is the brand's own mark, lifted from the wordmark and the product icon (both carry the notch at 68 % of the height), not a geometric figure a design system picked. The colours are the seven product colours office.eu publishes, which no other brand in the fleet has. And the story is the company's: a suite under European law. Nothing of the Conduction hexagon remains: not the pointy top, not the grid, not the ring.

## The motif and its construction

**The tag.** A rectangle with rounded corners and one round notch cut into its left edge. For a box of width W and height H:

- corner radius `r = H / 8` (24 px marker: 3 px; 32 px avatar: 4 px; 40 px tab: 5 px; 48 px: 6 px, the brand's small radius)
- notch: a circle of radius `ρ = 0.12 H`, centred on the left edge at `y = 0.68 H` from the top (the wordmark's tag: 0.68 and 0.109; the product mark: 0.68 and 0.114)
- the notch always sits lower-left; the tag is never mirrored and never rotated, so a stack of tags reads as a stack of labels, not as arrows

As an SVG path for a tag at (x, y): `M x+r,y H x+W-r A r r 0 0 1 x+W,y+r V y+H-r A r r 0 0 1 x+W-r,y+H H x+r A r r 0 0 1 x,y+H-r V y+0.68H+ρ A ρ ρ 0 0 0 x,y+0.68H-ρ V y+r A r r 0 0 1 x+r,y Z`.

As CSS, for a square element, no SVG needed: `border-radius: 12.5%` plus `mask-image: radial-gradient(ellipse 12% 12% at 0 68%, transparent 99%, #000 100%)` (the ellipse's two percentages make it a circle on a square box). That pair is the item-shape token; `ItemShape.buildmap.md` carries it.

**The world.** The whole page is the folder. On the band one row of four large tags (200 by 124, pitch 240, bottom-aligned 30 px above the edge) follows the folder edge: outline, raised, then the card, then raised, outline, with the logo centred above the gap; outlines are 2 px `#2b2d64`, raised ones `#1b1d49`. Below the edge is the desk: thirteen small pale tags at the back (a product colour at 12 %, 120 to 190 px wide, varied and overlapping like labels left on a desk, none under the card) and five solid product tags of 92 to 150 px with their white glyph and a soft shadow, laid out left and right of the card down to the footer. Scale says depth: the pale ones are farthest.

**The tabs.** Seven tags of 64 by 40 straddle the band's bottom edge, half on the navy, half on the light ground, like the labels on a folder: EU Drive `#c11605`, EU Docs `#491c84`, EU Spreadsheet `#7d4e24`, EU Presentation `#00979e` on the left of the card; EU Email `#02a324`, EU Calendar `#aa0059`, EU Talk `#0034aa` on the right; each with its white 20 px glyph. The glyphs are decorative (the tabs are `aria-hidden`); the two lightest colours, teal and green, keep white at 3.4 : 1 and 3.5 : 1, enough for a graphic, never used for text.

**The EU tag.** At the right end of the line, where the set's tag line already ends in a 96 px yellow block, the block becomes the tag: 96 by 40, `#ffe600`, "EU" in Montserrat 700 navy, 15.5 : 1. It is the only yellow on the page.

## The palette

| role | light | dark |
|---|---|---|
| band | `#020434` | `#0a0b2e` |
| field stroke | `#1b1d49` | `#2a2c6e` |
| ground | `#f9f9f9` | `#06060f` |
| EU tag | `#ffe600` with `#020434` text | the same (16 : 1 on `#0a0b2e`) |
| products | drive `#c11605`, docs `#491c84`, spreadsheet `#7d4e24`, presentation `#00979e`, email `#02a324`, calendar `#aa0059`, talk `#0034aa` | the same; each tab is white on its colour |
| the fills that light up | the product colour of the nearest tab, at 55 % over the band; behind the card the brand blue `#1570ef` | the same |

## What loops, and how

One cycle of 16 s, and a sway underneath it. Neither is a loader: nothing travels along a line and nothing spins.

1. **The sway** (8 s, continuous). The five solid tags on the desk rotate 1.4 degrees either way around their top edge, `ease-in-out`, each on its own phase, like labels hung on a wall when a door opens.
2. **The products are gathered** (0 to 9.8 s). The seven tabs on the edge light up in turn, 1.4 s apart: `transform: scale(1) → 1.14 → 1` over 0.9 s with a white glint (`opacity` 0 → 0.4 → 0) on the tab.
3. **The EU tag stamps** (11.2 s). The yellow tag presses once, `scale(1) → 1.16 → 1` over 0.8 s, and a yellow ring in its own shape grows out of it to 1.9 times and fades (1.2 s).
4. **Everything is labelled** (11.4 to 15 s). At the stamp, the five solid tags and two of the pale ones (one per product, seven in all) get their small yellow EU chip (36 by 22, "EU" in navy), `opacity` 0 → 1 in 0.5 s, 80 ms apart; the chips hold until 15 s and fade in 0.6 s, so the cycle starts clean.

Only `transform` and `opacity` animate. The form, the logo and the footer never move. No region changes more than twice in a cycle; across the page nothing changes more than once a second, far under the three flashes a second limit.

**The still frame** (`prefers-reduced-motion: reduce`, and `--brand-motion: off`): the world as drawn, no sway, no stamp, and every EU chip simply on: the finished state of the cycle, not a stopped one.

## The item shape

The tag replaces the hexagon as the Office EU item shape. Square uses (an avatar, a file tile, the calendar's today number, the icon ground of a notification) take the square tag: `border-radius: 12.5%` and the radial-gradient notch mask above. Small markers (a list bullet, a status dot, a label chip) take the same square at 8 to 12 px, where the notch is still visible as a bite out of the left edge. A wide tile (a tab, a chip with text) keeps `H / 8` corners and the notch at 68 % of its height.

Where it applies in the Office EU set: avatars (Contacts, Talk, Mail, Deck, Tables, Settings preview), the calendar today marker in the mini month and the day heading, file icon tiles in the list, the sidebar figure and the file picker, list markers in Talk's rich text and Tasks' headings, Deck's board bullets and label dots, and the icon ground of a notification. `ItemShape.buildmap.md` lists every selector.

## What office.eu already says and shows

Read on 18 December 2026 with Playwright (desktop 1440 and phone 390, light; the site has no dark scheme, a `prefers-color-scheme: dark` visit renders the same white pages). Pages: https://office.eu/ (home), /consumer, /business, /partners, /migration, /our-story, /faq, /media, /contact, the guides /eu-drive-consumer-guide and /eu-drive-business-guide, the comparisons /office-eu-vs-microsoft-365 and /office-eu-vs-google-workspace, /best-open-source-office-suite-2026, /legal, /legal/licensing, /cookies, /legal-note; and the sign-in https://app.office.eu/ (which redirects to https://iam.office.eu/realms/office/..., a Keycloak page). Screenshots in the lane's scratchpad under `officeeu-signature/site/`; the raw dump in `site/findings.txt`.

**Language and tone.** One language, English (`lang="en"`, no language switch). Short, plain, confident sentences; no exclamation marks except on the story page. Headlines in sentence case with capitals on key words.

**Headlines, verbatim.** Home h1: "All-in-One Office Suite, 100% European", under a pill "Built for Europe"; intro "Office EU is a complete cloud-based office suite (like Microsoft 365 or Google Workspace) that is 100% European-owned and runs entirely on European infrastructure." Home h2s: "Your European Office Suite", "Who Is It For?", "Start in Minutes, Move at Your Pace", "Office EU vs. Microsoft 365 & Google Workspace", "Built on Trust, Not Surveillance", "Frequently Asked Questions". Four figures under the hero: "27 EU Member States", "530M+ Population", "100% Core is Open Source", "Zero Foreign Jurisdiction". Our Story h1: "Regain Control", with "It's time to regain control, protect our data sovereignty and unleash Europe's creative and digital potential!" Consumer h1: "All-in-One Office Suite for Families and Individuals"; Business h1: "All-in-One Office Suite for Businesses"; Partners h1: "Become an Office EU Sales Partner"; Migration h1: "Migration to Office EU". Commitments list: "No data transfer outside the EU", "Full GDPR compliance by design", "Regular independent security audits", "No vendor lock-in, export your data anytime", "Community-driven development", "Transparent pricing, no hidden costs". The offer bar on every page: "Launch offer 25% discount for your first 12 months".

**The story.** Sovereignty and jurisdiction first (European-owned, European infrastructure, no foreign jurisdiction, GDPR), then privacy ("Built on Trust, Not Surveillance"), then open source, then migration from Microsoft 365 and Google Workspace ("Start in Minutes, Move at Your Pace", a three-step timeline Connect, Import, Keep Working, and "Our Promise: No forced cutover on day one, No downtime, No lost files or history"), then price. Two audiences, named on the home page: "Businesses" and "Individuals & Families".

**Visual language.** White pages, Montserrat throughout, the navy `#020434` header with the wordmark centred (the yellow EU tag is the only yellow on the site; it appears nowhere else, not as a chip, not as a marker), a blue `#1570ef` offer bar under it, blue primary buttons, white secondary buttons with a grey edge, light pills with a dot icon for section labels ("Built for Europe", "Our Commitments"), cards with 1 px grey edges and 16 to 24 px corners, generous whitespace on a 1248 px content grid (96 to 1344). The hero is text left and a photograph right: a person at a laptop on a video call, in a rounded frame **with a round notch cut out of its left edge, about two thirds down**: the tag shape of the logo, applied to a photograph. Photography, not illustration, everywhere a picture is used: the hero, "Europe at night from space" on the story page and the guide pages (city lights across the continent under a dark sky), partners at a table, a press-conference photo on the media page. There is no drawn illustration anywhere on the site. Products are shown as rounded-square icons (96 px, 6 px corners, a soft-light vertical gradient over the product colour, a white **filled** glyph: a cloud with an up arrow for EU Drive, a pencil for EU Docs, a calculator grid for EU Spreadsheet, a presentation board for EU Presentation, a calendar for EU Calendar, three people for EU Talk, an envelope for EU Email), each with a status pill ("Live now" in teal for EU Drive, "Coming soon" outlined for the other six) and, for Drive and Spreadsheet, a screenshot of the app in a browser frame. The order of the suite on the home page: EU Drive, EU Docs, EU Spreadsheet, EU Presentation, EU Calendar, EU Talk, EU Email. The one dark section ("Built on Trust, Not Surveillance") is navy `#020434` with slightly raised navy cards and teal check marks. Small outline icons (shield, globe, people, data centre) in blue on a light blue square for the four figures.

**Motion.** Almost none. The only animation on the site is the FAQ accordion (`animate-in slide-in-from-top`, 0.2 s) and hover transitions on buttons and cards (the computed sheet lists 20 to 70 transitioned elements per page). No video, no Lottie, no canvas, no moving hero, no parallax.

**Phone (390).** Everything stacks: wordmark left with a burger menu, the offer bar on two lines, the pill, the headline, the intro, the two buttons stacked, then the photo (with its notch), then the four figures as two columns.

**The sign-in at app.office.eu (18 December 2026).** A Keycloak page on the light ground `#f9f9f9`: the navy wordmark top left (161 by 48), one white card centred (560 wide, 24 px corners, a soft shadow), "Step 1 of 2" with two grey progress bars, h1 "Login to your account", "Enter your email below to continue", a label "Email address" above a 44 px field with a blue focus ring, a checkbox "Keep me signed in", a full-width blue button "Continue". No imagery, no band, no footer, no animation. The same on the phone, the card at full width.

### What this means for the signature sign-in, change by change

- **The tag shape is confirmed as the brand's own.** The hero photograph on office.eu carries the same round notch on its left edge at the same height as the logo's tag. The item shape and the whole label-line concept keep that notch; nothing to change, and the construction rule (notch at 0.68 H) now has the site as a second source.
- **Product glyphs follow the site's icons.** The site shows the seven products as rounded squares with white filled glyphs (cloud with arrow, pencil, calculator grid, presentation board, calendar, three people, envelope). The tabs on the edge and the solid tags on the desk now carry those same filled glyphs, with the detail lines (the arrow, the grid, the envelope flap, the calendar rings) in the product colour, and a soft-light vertical sheen over every solid tag as on the icons. Round 3 used outline glyphs of my own (a drive as a box, a chat bubble for Talk): replaced.
- **The suite order follows the home page.** Drive, Docs, Spreadsheet, Presentation on the left of the card; Calendar, Talk, Email on the right. Round 3 had Email, Calendar, Talk on the right: reordered, and the EU chips keep one per product.
- **The copy says what the site says.** The site's one claim is "100% European"; its sign-in says "Login to your account" and "Keep me signed in". The card's subtitle on this board becomes "Log in op je Europese werkplek, 100% in de EU." (the set's `login.subtitle`; the demo is Dutch, so the claim is translated, not the brand), and the footer line becomes "Office EU · 100% Europees · gehost in de EU · open source", the three facts of the figures row. "Welkom terug" stays: the real Keycloak page says "Login to your account", and the Nextcloud login is the second door, for people who already have an account.
- **No photograph on the sign-in.** The site's pictures are photographs, but a photograph behind a form is what the site's own sign-in avoids: its card sits on the plain ground. The world of the sign-in stays flat and vector, drawn from the logo and the icon set, which are the site's only drawn elements. Nothing to change.
- **Yellow stays reserved for the EU tag and its chips.** On the site the yellow appears only in the wordmark; the board uses it only on the EU tag and the small EU chips, both the wordmark's own element. Nothing to change.
- **Motion stays calm.** The site barely moves (0.2 s accordions, hover only), so a loud loop would feel foreign. The 16 s cycle stays as it is: a slow gathering, one stamp, the chips; the sway at 1.4 degrees. Nothing to change.
- **Dark mode is ours, not theirs.** The site has no dark scheme; the dark boards follow Nextcloud's dark login with the site's own dark section (navy ground, raised navy cards, the same product colours) as the palette. Nothing to change.
- **Not carried.** The "Live now" / "Coming soon" status of each product (a login page does not show a roadmap), the launch-offer bar (marketing, not a workplace), the "Built for Europe" pill (the footer line carries the same fact).
