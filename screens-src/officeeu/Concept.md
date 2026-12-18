# Office EU: the label line

The graphic concept behind the signature sign-in (`SignInSignature`, `SignInSignaturePhone`, their dark twins) and the item shape (`ItemShape`, `ItemShapeDark`) that replaces the Conduction hexagon everywhere in the Office EU set. Written 18 December 2026, before the boards.

## The idea

Office EU's wordmark is a sentence: the word "Office", then a yellow label that says "EU". The label is a tag with a round notch on its left edge, the hole a string goes through. Office EU puts that tag on everything it offers: a file in EU Drive, a document, a sheet, a slide deck, a mail, an appointment, a call. The promise of the product is the label: whatever you make here is made, stored and kept in the EU. So the concept is **the label line**: a navy band across the top of the page, the edge of a folder, with the seven products hanging on that edge as coloured tabs, and at the end of the line, where the brand's tag line already ends in a yellow block, the yellow EU tag itself. Read left to right the page says what the wordmark says: Office, then EU.

It is Office EU's and nobody else's for three reasons. The shape is the brand's own mark, lifted from the wordmark and the product icon (both carry the notch at 68 % of the height), not a geometric figure a design system picked. The colours are the seven product colours office.eu publishes, which no other brand in the fleet has. And the story is the company's: a suite under European law. Nothing of the Conduction hexagon remains: not the pointy top, not the grid, not the ring.

## The motif and its construction

**The tag.** A rectangle with rounded corners and one round notch cut into its left edge. For a box of width W and height H:

- corner radius `r = H / 8` (24 px marker: 3 px; 32 px avatar: 4 px; 40 px tab: 5 px; 48 px: 6 px, the brand's small radius)
- notch: a circle of radius `ρ = 0.12 H`, centred on the left edge at `y = 0.68 H` from the top (the wordmark's tag: 0.68 and 0.109; the product mark: 0.68 and 0.114)
- the notch always sits lower-left; the tag is never mirrored and never rotated, so a stack of tags reads as a stack of labels, not as arrows

As an SVG path for a tag at (x, y): `M x+r,y H x+W-r A r r 0 0 1 x+W,y+r V y+H-r A r r 0 0 1 x+W-r,y+H H x+r A r r 0 0 1 x,y+H-r V y+0.68H+ρ A ρ ρ 0 0 0 x,y+0.68H-ρ V y+r A r r 0 0 1 x+r,y Z`.

As CSS, for a square element, no SVG needed: `border-radius: 12.5%` plus `mask-image: radial-gradient(ellipse 12% 12% at 0 68%, transparent 99%, #000 100%)` (the ellipse's two percentages make it a circle on a square box). That pair is the item-shape token; `ItemShape.buildmap.md` carries it.

**The field.** On the navy band the tag repeats as a texture: outlines 48 by 28 on a 64 by 40 pitch, every second row shifted half a pitch, 1 px stroke in the raised navy `#1b1d49` on `#020434`. The texture is quiet on purpose: the white wordmark on the raised navy is still 16 : 1, and the field says "everything here carries a label" without competing with the form.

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

Two motions, both ambient, neither a loader.

1. **Work being labelled** (period 12 s). Twenty tags in the field fill for a moment in the colour of the nearest product and fade again: a file saved in Drive on the left, a mail sent on the right. Each fill is `fill-opacity` 0 → 0.55 in 0.72 s, held 1.9 s, back to 0 in 1 s (`ease-in-out`), on its own delay inside the 12 s cycle, so two or three are lit at any moment and nothing travels. The schedule is fixed, so the loop is seamless and the same every time. No single region changes more than twice in 12 s; the page as a whole never changes more than once a second, far under the three flashes a second limit.
2. **The tag is pressed on** (period 6 s). The yellow EU tag settles once every six seconds: `transform: scale(1) → 1.04 → 1` over 1.2 s, `cubic-bezier(.2, .8, .2, 1)` out and `ease-in` back, then rest. The navy "EU" moves with its tag, so the contrast never changes.

Only `fill-opacity`, `opacity` and `transform` animate. The form, the logo and the footer never move. Nothing passes behind a field.

**The still frame** (`prefers-reduced-motion: reduce`, and `--brand-motion: off`): the field, the seven tabs and the EU tag as drawn, with five field tags filled at 45 % (Drive, Docs, Presentation on the left; Email, Calendar on the right) so the still looks finished, not stopped.

## The item shape

The tag replaces the hexagon as the Office EU item shape. Square uses (an avatar, a file tile, the calendar's today number, the icon ground of a notification) take the square tag: `border-radius: 12.5%` and the radial-gradient notch mask above. Small markers (a list bullet, a status dot, a label chip) take the same square at 8 to 12 px, where the notch is still visible as a bite out of the left edge. A wide tile (a tab, a chip with text) keeps `H / 8` corners and the notch at 68 % of its height.

Where it applies in the Office EU set: avatars (Contacts, Talk, Mail, Deck, Tables, Settings preview), the calendar today marker in the mini month and the day heading, file icon tiles in the list, the sidebar figure and the file picker, list markers in Talk's rich text and Tasks' headings, Deck's board bullets and label dots, and the icon ground of a notification. `ItemShape.buildmap.md` lists every selector.
