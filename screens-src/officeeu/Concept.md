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
