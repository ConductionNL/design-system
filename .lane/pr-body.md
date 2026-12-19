Ruben's review of the local Conduction demo (Nextcloud 34, thematiq conduction-new, 13 Dec 2026) named three things: the generic round close button on dialogs, the cramped primary button at the top of the app navigation, and the "well" the app content sits in. This PR answers all three on the boards, which are the UI canon; thematiq builds from them.

## What changed

- **Dialog board** (`conduction/Dialog`): the `Steun Pipelinq` note of `CnSupportDialog` in Dutch, over the Pipelinq page Organisaties, in the full-width shell. Backdrop, card, head with mono eyebrow, the close button, the founder signature with a hex avatar, and the foot with the primary button at the right.
- **Components sheet**, block 14 `Dialogen`: the close button in four states (rest, hover, active, focus) and a 480 px confirmation on the dimmed ground, with the measures in mono. Block 15 `Schil op volle breedte`: the Nextcloud well next to the Conduction full-bleed shell, with the theme variables.
- **Sidebar part**: the primary button is now exactly as wide as the rows (12 px from the sidebar edge, the row inset), 16 px under the bar, 44 px tall, radius 6, 24 px of air under it. Every board importing Sidebar is rebuilt (Shell, PqCustomer, CnKqHandover, CnKqHandovers, CnKqRotationRequest).
- **Shell**: the full-bleed rule is now stated (README, caption, block 15) rather than an accident of drawing; the board never had the well. Shell and Dialog stack under 720 px (sidebar hidden, one column, the table scrolls inside its card).
- `screens-src/conduction/README.md`: sections "The shell is full width" and "Dialogen". `tokens/README.md`: the dialog's AA pairs.

## Decisions (for Ruben, batched)

1. **Close button is a 6 px rounded square, not a hex.** A hex is cut with `clip-path`, which also cuts any outline, so a hex close button would need a second hex behind it to show focus. The kit reserves hexes for identity (avatars, bullets, counters, app icons) and gives every control radius 6; the close button follows the controls, and its focus ring is the same even ring every other button has. 36 px, 20 px cross with a 2 px round-capped stroke in cobalt-700; hover cobalt-50 with the cross in cobalt, active cobalt-100.
2. **Focus ring stays the kit's ring** (KNVB outline plus cobalt-900 halo) on the same 6 px corners. Ruben mentioned the orange ring; I read the complaint as the generic round button, not the kit's ring, which every control shares. If the ring itself should go cobalt on dialogs, that is a kit-wide change and a separate decision.
3. **Backdrop is cobalt-900 as a layer at `opacity: 0.6`**, never an rgba fill. Opacity on a solid layer is already the kit's way (the ambient hexes dim the same way). Over cobalt-50 the dimmed ground is `#656f7f`, over white `#6c7482`.
4. **One orange per dialog** is the hex bullet in the eyebrow; the primary button in the foot is cobalt. The founder's avatar is a cobalt-100 hex with initials (no photo on the board).
5. **Footer labels shortened** to fit 640 px on one line: `Doneren`, `Hulp`, `Naar de App Store`, `Stel een functie voor`. The live `CnSupportDialog` labels (`Doneer`, `Hulp inschakelen`, `Beoordeel in de App Store`, `Stel een functie voor`) can stay; the board shows the layout, not the catalogue.
6. **Full-bleed in thematiq is not a layout option yet**: `LayoutOptionsService` on main knows `workplace_layout` (`default`, `light`) and `brand_stripe` only. The flush shell exists per set: `baarn.css` sets `--body-container-margin: 0px; --body-container-radius: 0px` on `body:not(#body-login)`, and the La Suite system does it in `css/systems/lasuite/element-overrides.css` (flush `#app-navigation-vue`, `body > #content-vue { inset: 0 }`). I recommend the same block in `css/token-overrides/conduction-new.css` now, and a `workplace_shell` option (`well`, `full-bleed`) later if more sets want it.

## Implementation notes for thematiq (conduction-new)

**Full-bleed shell** (`css/token-overrides/conduction-new.css`, copy of the baarn block):

```css
body:not(#body-login) {
	--body-container-margin: 0px;
	--body-container-radius: 0px;
	--body-height: calc(100% - env(safe-area-inset-bottom) - var(--header-height) - var(--body-container-margin));
}
:is(#content, #content-vue) #app-navigation-vue.app-navigation {
	border-inline-end: 1px solid var(--color-border);
	border-radius: 0;
}
:is(#content, #content-vue) #app-content-vue, :is(#content, #content-vue) #app-content {
	border-radius: 0;
}
```
Content grids stay full width (no `max-width` on `#app-content-vue`), and the page scrolls, not an inner box. Cards keep radius 10.

**App navigation primary button** (`NcAppNavigationNew`, `.app-navigation-new`): `margin: 16px 12px 24px` (12 px equals the row inset of `.app-navigation-entry`), `height: 44px`, `border-radius: 6px`, width 100% of the remaining column, no top margin collapsing into the bar.

**Dialog chrome** (`NcModal` / `NcDialog`):

```css
.modal-mask { background-color: transparent; }
.modal-mask::before { content: ''; position: absolute; inset: 0; background: var(--conduction-color-text-strong, #0a172f); opacity: .6; }
.modal-wrapper { position: relative; }
.modal-container, .dialog { border-radius: 10px; border: 1px solid var(--color-border); box-shadow: none; }
.dialog__name, .modal-header h2 { font: 700 24px/1.15 Figtree; letter-spacing: -0.02em; color: var(--conduction-color-text-strong); padding: 24px 28px 0; }
.dialog__actions { padding: 16px 28px 20px; border-top: 1px solid var(--color-border); gap: 8px; }
.modal-container__close { width: 36px; height: 36px; border-radius: 6px; background: transparent; color: var(--conduction-color-text-body, #152d5c); top: 24px; right: 28px; }
.modal-container__close:hover { background: var(--conduction-color-surface-subtle, #eef2f8); color: var(--color-primary-element); }
.modal-container__close:active { background: var(--conduction-color-surface-sunken, #dce3f0); }
.modal-container__close:focus-visible { outline: 2px solid var(--conduction-color-focus-ring); outline-offset: 2px; box-shadow: 0 0 0 4px var(--conduction-color-text-strong); }
.modal-container__close .material-design-icon svg { width: 20px; height: 20px; }
```
Place the close rules after the library rules at weight (0,2,1) or more: `NcButton`'s own `position: relative` and the server's `button:hover` paint beat a plain class (see memory `core-button-css-outranks-scoped-rules`). Under 720 px: `.modal-wrapper--normal .modal-container { width: calc(100% - 24px); }`, actions stacked with the primary on top. Widths: 480 confirmation, 640 form, 960 wide.

## AA pairs added (tokens/README.md)

| pair | ratio |
|---|---|
| close cross `#152d5c` on white (rest) / on cobalt-50 (hover) | 13.45 / 11.97 : 1 |
| close cross `#21468b` on cobalt-100 (active) | 7.04 : 1 |
| white card on the dimmed ground over cobalt-50 `#656f7f` / over white `#6c7482` (UI, 3:1) | 5.08 / 4.71 : 1 |
| subtitle `#4d69a4` on white | 5.42 : 1 |
| founder hex initials: cobalt-600 on cobalt-100 | 8.53 : 1 |
| kit focus ring on the white card: KNVB outline next to the cobalt-900 halo | 5.93 : 1 |

## Verified

- `build.py --only` for Dialog, Shell, Sidebar, Components, PqCustomer, CnKqHandover, CnKqHandovers, CnKqRotationRequest: exit 0; `board_fresh.py` fresh for all four changed sources.
- Rendered and looked at `?ds=conduction`: Dialog 1440 and 390, Shell 1440 and 390, Components (tail), PqCustomer 1440. The dim was checked by pixel (`#6c7482` under the backdrop) because an image preview levels it away.
- `i18n.py extract --app conduction`: HEAD's `_common.json` kept, untouched catalogues restored; English filled for every new string in `conduction-Dialog.json`, `conduction-Components.json`, `conduction-Shell.json`. `i18n.py check` has 251 errors on main already, none in these files (only "value equals key" warnings).
- `screens.json` diffed semantically against main: only `conduction/Components`, `conduction/Dialog`, `conduction/Shell` (notes) and `conduction/Sidebar` (height) differ; `_common.json` drops no key. `test_capabilities.py` OK. `capabilities.py` and `components.py` were not run.
- Inherited, not fixed: the `Header` part has no phone rules (its pinned-app nav and search run to 625 px at 390); that part belongs to the notification-menu lane.

## Boards

- https://identity.conduction.nl/screens/boards/conduction-Dialog.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-Components.html?ds=conduction#h-dialogen
- https://identity.conduction.nl/screens/boards/conduction-Shell.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-Sidebar.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-PqCustomer.html?ds=conduction

AI assistance: the boards, copy and notes in this PR were drawn with Claude Code (Fable 5.1) and reviewed by Ruben van der Linde.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
