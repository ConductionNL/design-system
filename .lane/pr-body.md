## What this designs

Ruben's call of 14 Dec 2026: the Conduction dialog close button is a hex, not the rounded square the 13 Dec lane chose (#1511). This PR draws it so it works, focus included.

- **The hex:** a pointy-top hex of 36 x 41.6 (the house's avatar hex) as the icon box, inside a 44 x 44 transparent button that is only the hit area. No fill at rest, hover cobalt-50, active cobalt-100, disabled cobalt-300 cross; the 20 px cross with a 2 px round-capped stroke. Compact size for panels and the sidebar: 28 x 32.3 with a 16 px cross, same 44 hit area.
- **Focus follows the hex:** two clipped pseudo-elements behind the icon box, shown on `:focus-visible` only: a 2 px cobalt-900 hex ring (40 x 46.2) against the hex and a 2 px KNVB orange hex ring (44 x 50.8) outside it, both `clip-path: polygon(evenodd, outer hex, inner hex inset 2 px)`. No outline, no border-radius, no box-shadow: nothing bends round a corner. Reduced motion drops the 160 ms hover transition; forced colours paint both bands `Highlight`.
- **Boards:** `conduction/Dialog` (the Steun Pipelinq dialog, the one Ruben showed, with the hex close; phone head at 390 checked), `conduction/Components` block 15 (five states, compact row, focus at 400% on white, cobalt-50 and the dimmed layer, the 480 px confirmation with the close in focus), `conduction/CnKqShareCreate` (same close button).
- **Docs:** `screens-src/conduction/README.md` rewrites the close-button rule and adds "The hex close button: contract for thematiq" (which element, clip-path values, sizes, tokens, hit area, how it replaces NcModal's `.modal-container__close` and CnDialogHeader's `.cn-dialog-header__close`, reduced motion, forced colours). `tokens/README.md` adds the measured pairs.

## Brand sources

Conduction's own kit in this repo (`tokens.css`, `brand/tokens.json`): cobalt-900 `--conduction-color-text-strong`, KNVB orange `--conduction-color-focus-ring`, cobalt-50/100 surfaces, cobalt-700 body text, cobalt-300 border-default. No new colour.

## AA, measured

| pair | ratio |
|---|---|
| focus halo band cobalt-900 on white / cobalt-50 / dimmed ground `#656f7f` (UI 3:1) | 17.85 / 15.89 / 3.51 : 1 |
| focus ring band KNVB orange on white / against the cobalt-900 band | 3.01 / 5.93 : 1 |
| KNVB orange on cobalt-50 (the inner band carries the 3:1 there) | 2.68 : 1 |
| cross cobalt-700 on white (rest) | 13.45 : 1 |
| cross cobalt on cobalt-50 (hover) / cobalt-100 (active) | 8.08 / 7.04 : 1 |
| cross cobalt-300 on white (disabled, a shape) | 3.02 : 1 |

## Verified

- `build.py --only` for the three boards, exit 0; `board_fresh.py` fresh for all three.
- Rendered headless at 1440 (Dialog, Components full height, CnKqShareCreate) and at 390 (Dialog, Components) and looked; the focus state zoomed at 400% in the real dialog and in block 15: the ring follows the hex in both bands.
- `i18n.py extract --app conduction` and `check`: 251 errors, the same count as main; the new strings have their English. `_common.json` drops no key (restored main's file plus the five strings extract moved into it).
- `screens.json` changes: only `conduction-Components` (h, note) and `conduction-Dialog` (note). `capabilities.py` and `components.py` not run.
- pytest is not installed on this box; the screens unit tests did not run here.

## Boards

- https://identity.conduction.nl/screens/boards/conduction-Dialog.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-Components.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-CnKqShareCreate.html?ds=conduction

🤖 Generated with [Claude Code](https://claude.com/claude-code)
