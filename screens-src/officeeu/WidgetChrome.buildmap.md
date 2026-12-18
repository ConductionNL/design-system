# Build map: the shared widget chrome in the Office EU set

The chrome is the one of `conduction/WidgetChrome.buildmap.md`: the same props, slots, menu groups, row controls and empty-cell rule. This file lists only what the Office EU set does differently, so a thematiq lane sets it in `css/token-overrides/officeeu.css` and nothing else changes.

| part | Conduction | Office EU |
|---|---|---|
| font | Figtree, IBM Plex Mono for context | Montserrat (`--thematiq-font`), `ui-monospace` for context |
| card | radius 10 px, border `#b6c2dd`, no shadow | radius 16 px, border `--oe-line #e9eaeb`, shadow `0 2px 8px rgba(2,4,52,0.05)` (LpWorkspace) |
| title mark | hexagon 12 × 14 in orange `#f36c21` | the tag of `ItemShape` (`--thematiq-item-shape: label`), 12 × 12 in `--oe-primary #1570ef` |
| title weight | 700 | 600 (Montserrat reads heavier) |
| link colour | `#21468b`, hover `#c64e0b` | `--oe-link #175cd3`, hover `#1570ef` |
| primary pill, checkbox on | `#21468b` with white | `#1570ef` with white; dark: `#8cb9f7` with `#111111` |
| checkbox off border | `#8095bd` | `--oe-field #717680`; dark `#b8b9cc` |
| today | `#833307` 700 | `#b54708` 700; dark `#fdb022` |
| overdue, high | `#8d1720` / `#ae1c28` | `#b42318` / `#c11605`; dark `#fda29b` |
| ok | `#3d7c3a` / `#2c5a2a` | `#02a324` / `#027a48`; dark `#75e0a7` |
| calendar rail, now | cobalt, now orange `#c64e0b` | blue `#175cd3`, now navy `#020434`; dark now in the EU yellow `#ffe600` |
| hover edge | cobalt `#21468b` | blue `#175cd3`, shadow `0 2px 8px rgba(2,4,52,0.12)` |
| focus ring | orange `#f36c21` with a 4 px navy halo | blue `#1570ef`, no halo (ItemShape) |
| popover | radius 10 | radius 12 |
| dark ground, surface, line | `#0a172f`, `#102246`, `#1b3a75` | `#06060f`, `#0a0b2e`, `#2e2e39` (ItemShapeDark) |
| toast | `#0a172f` with the page ground as text; dark `#dce3f0` on `#0a172f` | `#181d27` with `#fafafa`; dark `#e4e4ef` with `#111111` |

Numbered markers and the undo icon use the tag, never the hexagon; every `clip-path: polygon(50% 0, 100% 25%, …)` the Conduction board draws becomes `border-radius: 12.5%` with the notch mask of `ItemShape`.

The board's section 5 redraws three widgets of `LpWorkspace` (Mijn taken, Klantzaken from DqCases, Agenda) instead of LpToday's; the widgets Migraties die lopen, Status van de diensten, Partnerpijplijn and Team take the same chrome with their own first menu group ("Nieuwe migratie", "Nieuwe partner").

Gate, 18 December 2026, in the set's own design system (`?ds=officeeu`): `officeeu-WidgetChrome: axe clean; targets<24px: 0` and `officeeu-WidgetChromeDark: axe clean; targets<24px: 0`.
