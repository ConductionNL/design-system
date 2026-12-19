## What this is

The Conduction version of the "Vandaag eerst" hero that the Common Ground DAWO workspace opens with (`commonground-LpWorkspace`). Ruben asked for it on 12 Dec 2026 for the Conduction workspace.

1. **`TodayFirst.dc.html`**, a reusable part in the conduction set. Cobalt `#21468b` surface with the hex mesh in the corner (SVG polygon outlines, cobalt-600, no gradients or rgba), the date as a mono eyebrow with the KNVB hex bullet, a 32 px Figtree greeting, one summary sentence built from counts, the orange primary button and a white ghost button, and at the right a white card with up to three priorities. Each priority is a pointy-top hex number (urgent orange `#c64e0b`, normal cobalt, low cobalt-100), a title and a reference or time in IBM Plex Mono. The orange button and the urgent hex are the kit's "orange on a blue surface" pair. Under 720 px it stacks; in a host narrower than 1200 px the items go to two lines (container query).
2. **`LpToday`** opens with it (the old title row is gone, a small "Mijn werkplek" row with the Widgets button sits under it). The dashboard data now agrees with the hero: three tickets waiting on Noor, two customer calls (10:30 Delft, 11:00 Zuiddrecht), one installation window.
3. **`Components`** gets block 12 with the part and its prop list. README table, canvas, capability notes, English catalogues updated.

## Spec note for launchpad: one generic "today first" widget

One widget, used by conduction, commonground and the demos; only the theme and the data differ.

Inputs
- `greeting`: string (Goedemorgen / Good morning) + `name` (first name); `date`: the formatted date line (eyebrow).
- `summary`: one sentence composed from counts, for example `Je hebt vandaag {calls} klantgesprekken, {tickets} tickets die op jou wachten en {extra}.` The sentence is a template per language with the counts as parameters; the widget shows it as given.
- `items[]`, at most 3, in priority order. Each: `title` (string), `reference` (string: a case or ticket id, or a time or window; rendered in mono), `link` (url), `severity` (`urgent` | `normal` | `low`). The marker is the position number (1 to 3); severity sets its colour (urgent = the theme's accent, normal = primary, low = primary-light).
- `actions`: exactly two: `primary {label, link}` (theme accent on the panel), `secondary {label, link}` (ghost).
- `label`: the card title, default "Vandaag eerst" / "Today first".

Behaviour
- The panel is the first block of the dashboard, full width, before the key figures.
- Items are links; the whole row is the hit area; the number is decorative (`aria-hidden`), the link's accessible name is "n. title, reference".
- Empty `items` hides the card and the panel spans one column; empty `summary` hides the sentence.
- Theme: the shapes in the corner and the marker shape come from the design system (hexes for Conduction, diamonds for Common Ground), not from the widget.

Drawn boards: `conduction/TodayFirst` (this hero), `commonground/LpWorkspace` (the DAWO version).

## AA (no new colours; measured pairs in `screens-src/conduction/tokens/README.md`)

| pair | ratio |
|---|---|
| white on cobalt (greeting, ghost button edge) | 9.08 : 1 |
| cobalt-100 `#dce3f0` on cobalt (date, summary) | 7.04 : 1 |
| white on coral-600 `#c64e0b` (primary button, urgent hex number) | 4.67 : 1 |
| white on cobalt (hex numbers 2 and 3) | 9.08 : 1 |
| cobalt-600 on cobalt-100 (a low item) | 8.53 : 1 |
| cobalt-900 / cobalt-400 on the white card (title / mono reference) | 17.85 / 5.42 : 1 |
| KNVB hex bullet on cobalt (shape) | 3.02 : 1 |

## Verified

- `build.py --only` for the three boards: exit 0, `board_fresh.py` fresh for all three.
- Rendered and looked at `conduction-TodayFirst`, `conduction-LpToday` and `conduction-Components` at 1440 (NL and EN) and `TodayFirst` and `LpToday` at 390 (board width overridden to 390 in a scratch copy, since a flattened board is fixed at 1440).
- `screens.json` and `i18n/en/index.json` differ from main only in the three conduction boards; `_common.json` gains 9 strings and fills 2 empty ones, drops none (an `extract` on this box would drop 43 stale keys from other sets; that was reverted and left to the coordinator).
- `i18n.py check`: 251 errors, main has 252 (all inherited, none in the touched catalogues).
- `scripts/screens` unit tests: 39 run, 1 failure `test_aliases.MapTest.test_new_names_are_unique_and_never_old` (1181 != 1179), which fails on main too. Inherited, not touched.
- Not run: `capabilities.py`, `components.py` (per the lane brief).

## Decisions made (for Ruben)

- The Widgets button moved out of the hero to a "Mijn werkplek" row under it; the hero keeps exactly two actions.
- The example counts were made consistent with the dashboard below: three tickets waiting (tickets widget and KPI changed), the 10:30 Delft call and the 14:00 to 16:00 installation added to the agenda.
- Times use `10:30` (as the other Conduction boards do), not `10.30 uur` (DAWO style).
- The card is white on the cobalt panel (like the Hero's centre hex), not dark on dark as in DAWO.

Boards: https://identity.conduction.nl/screens/boards/conduction-TodayFirst.html?ds=conduction · https://identity.conduction.nl/screens/boards/conduction-LpToday.html?ds=conduction · https://identity.conduction.nl/screens/boards/conduction-Components.html?ds=conduction · reference https://identity.conduction.nl/screens/boards/commonground-LpWorkspace.html?ds=commonground

AI disclosure: boards, copy and this description were drafted with Claude Code (Fable 5.1) in a design lane and reviewed by Ruben before merge.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
