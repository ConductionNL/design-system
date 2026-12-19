## What this designs

The notifications menu of the Conduction workspace: the panel that opens under the bell in the cobalt top bar. Today Nextcloud 34 shows tall white cards (time, a big X, a square app icon, a subject, a body line that repeats the subject and a large "Openen" button, three near-identical cards and a footer "Wis alle meldingen"). This replaces that with one 408 px panel in the Conduction set.

- Part `Notifications.dc.html` (`screens-src/conduction/`), props `state` (mixed, voor-jou, empty, loading), `filter`, `hover`, `focus`, `sheet="ja"` (phone), `notch`, `width`.
- Boards: `NotificationsOpen` (1440, the panel under the bell, filter Alles, a hovered row), `NotificationsVoorJou` (filter Voor jou, a row in keyboard focus), `NotificationsEmpty` (bell without a counter, "Je bent bij"), `NotificationsLoading` (four quiet rows), `NotificationsPhone` (390, the sheet under a compact bar). Row `rowCnMeldingen` in `canvas.json`, block 14 on `Components`.
- `Header` gets `bell="open"` (pressed on cobalt-600, `aria-expanded`) and hides its white hex counter at `notifications="0"`. All importers rebuilt.
- Set README (part table, motion note), `tokens/README.md` (AA table), English catalogues for every new board.

### The design

- Unread: a 10x12 coral-600 hex in a 14 px marker column, the row's one orange; the title cobalt-900 600. Read: cobalt-700 500, no marker.
- App: the app's 36x41 cobalt hex icon (the glyphs of `AppMenu`). A group ("3 klanten gewijzigd in Pipelinq") shows a cobalt-100 hex stacked behind it, the names in the meta line.
- Voor jou (a mention or an assignment to you): the row on cobalt-50 with the straight 3 px cobalt rail, title 700, the quote under a 2 px cobalt-400 bar. Filter chip "Voor jou" shows those only.
- One sentence per row: who in bold, then what. No body line that repeats it.
- An inline button only when the app offers one (Antwoorden, Deelnemen), otherwise the whole row is the link (the `a` covers the row).
- Dismiss: a 28 px cross that appears on hover or focus in place of the time. On the phone it is always visible and the time moves into the meta line.
- Head: Meldingen, "5 ongelezen" in mono, Alles gelezen. Filters Alles / Ongelezen / Voor jou as pills with mono counts. Day separators Vandaag / Eerder with a hairline and a count. Foot: Meldingen instellen, Wis gelezen.
- Time in IBM Plex Mono: 12 min, 2 u, gisteren, 2 d.
- Hover: cobalt-100; the muted meta goes cobalt-700 there because cobalt-400 on cobalt-100 is 4.21 : 1. Focus: the kit's ring (KNVB 2 px plus the cobalt-900 halo), drawn inset so the panel does not clip it.
- Motion, per the set's tokens: the panel enters in 320 ms from 8 px above, rows 50 ms apart from 6 px above, the coral hex lands last in 160 ms from `scale(0)`; the loading rows breathe in 1.4 s; all off under `prefers-reduced-motion`.

### AA, measured (added to `tokens/README.md`)

| pair | ratio |
|---|---|
| unread hex, shape: `#c64e0b` on white / cobalt-50 / cobalt-100 | 4.67 / 4.16 / 3.62 : 1 |
| KNVB `#f36c21` on cobalt-50, rejected for the marker | 2.68 : 1 |
| title on the hover row: `#0a172f` on `#dce3f0` | 13.85 : 1 |
| meta and time on the hover row: `#152d5c` on `#dce3f0` | 10.43 : 1 |
| meta on the voor-jou row: `#4d69a4` on `#eef2f8` | 4.83 : 1 |
| rail, shape: `#21468b` on `#eef2f8` / `#dce3f0` | 8.08 / 7.04 : 1 |
| quote bar, shape: `#4d69a4` on white / cobalt-50 / cobalt-100 | 5.42 / 4.83 / 4.21 : 1 |
| count in the selected chip: `#dce3f0` on `#21468b` | 7.04 : 1 |
| chip edge, shape: `#8095bd` on white | 3.02 : 1 |
| pressed bell: white on `#1b3a75` | 11.0 : 1 |
| hex counter on the bell: `#21468b` on white | 9.08 : 1 |

## Implementation notes (Nextcloud notifications app + thematiq conduction-new)

The panel is Nextcloud's `notifications` app: an `NcHeaderMenu` (NcPopover) under the bell with a `.notifications__container` list of `.notification` items (`notification-heading`, `notification-subject`, `notification-message`, `notification-actions`, `action-close`). What thematiq can do with CSS on that markup, and what needs an app or nc-vue change:

| element | thematiq CSS on the notifications app | needs a change |
|---|---|---|
| panel 408 px, white, hairline, 10 px radius, hex pointer, enter motion | yes: `.notifications .header-menu__wrapper` width, background, border, radius, `::before` as the hex pointer (clip-path), `@keyframes` on open; respect `prefers-reduced-motion` | |
| bell pressed state, white hex counter, no counter at 0 | yes: `#header .notifications .header-menu__trigger[aria-expanded="true"]` background cobalt-600; `.notifications__button .notification-count` as a clip-path hex (already in thematiq #3331 for the count) | |
| head: title, "5 ongelezen" in mono, Alles gelezen | partly: the app has a "Mark all as read" action in the header; the mono count line is a new element | notifications app: a count line in the header (or `aria-live` text we restyle) |
| filters Alles / Ongelezen / Voor jou | no: the app has no filter | notifications app: client-side filter chips; "Voor jou" = notifications whose `rich_subject` carries a `user` parameter equal to the current user, or `object_type` in (`chat`, `assignment`) |
| day separators Vandaag / Eerder | no: the list is flat | notifications app: group by `datetime` into today / earlier when rendering |
| row grid (marker, hex, text, time), hover cobalt-100 | yes: `.notification` as `display: grid`, `:hover` background, `.notification-heading` to the right column in mono; hide `.notification-message` when it equals the subject is not possible in CSS | notifications app: stop emitting the "Openen in X." message when there is a single link action, or thematiq hides `.notification-message` for apps that only repeat the subject |
| unread marker (coral hex) | partly: `.notification:not(.read)::before` as a clip-path hex, if the app exposes read state | notifications app: it does not mark read vs unread today (every shown notification is "unread"; dismiss is the only state). Needs a per-notification read flag (server API `isRead` or client state on open) |
| app hex icon with the app's glyph | yes: `.notification-icon img` inside a clip-path hex container (`.notification-icon` width 36, height 41, background cobalt, the icon as a white mask) | the app ships icons as `<img>`; a CSS mask (`mask-image: url()`, `background: white`) gives the white glyph |
| grouped rows ("3 klanten gewijzigd") | no | notifications app or the sending app: collapse notifications with the same `object_type` and app into one row with the names, or the sending app emits one grouped notification (OpenRegister `x-openregister-notifications` dialect can batch per object type) |
| who in bold, one sentence | yes: `.notification-subject .rich-text .user-bubble` stays, restyled as bold text without the bubble chip | |
| quote on a mention | partly: Talk mentions put the message in `notification-message`; style it with the quote bar for `data-app="spreed"` | |
| inline action only when offered | yes: `.notification-actions .button-vue` as the 32 px secondary; hide the primary "open" action when its href equals the link (needs a data attribute) | notifications app: mark the default link action so thematiq can hide the duplicate button (`.notification-actions a[data-primary-link]`) |
| whole row as the link | partly: `.notification-subject a` with `::after { inset: 0 }` inside a `position: relative` row | |
| dismiss on hover in place of time | yes: `.action-close` opacity 0, visible on `:hover`/`:focus-within`, positioned over the time; `.notification-heading` hidden on hover | |
| mark all read, settings link, Wis gelezen | partly: the header action and the footer "Dismiss all" exist; relabel through the app's l10n | notifications app: "Wis gelezen" (dismiss read only) needs read state |
| empty state "Je bent bij" with three hexes | yes: `.notifications__container .empty-content` restyled, hex illustration as a background SVG; copy via l10n override | |
| loading skeleton | no: the app shows nothing while loading | nc-vue `NcLoadingIcon` → thematiq can hide it and draw four skeleton rows with `::before` on the empty container during `aria-busy` |
| phone sheet at 390 | yes: media query on `.header-menu__wrapper`: full width, no pointer, radius 0 0 12px 12px, `.action-close` always visible, time into the meta line via `order` | |
| time in mono, short ("2 u") | partly: font via CSS; the app renders `moment().fromNow()` ("2 uur geleden") | notifications app: a short relative format, or thematiq leaves the long form (acceptable) |

The lowest-effort build: thematiq CSS for everything in column 2 (bar, panel, row grid, hex icon, hover dismiss, empty state, phone), plus two notifications-app changes that carry most of the gain: hide the duplicate message/button pair when the subject already links, and client-side filter chips with day separators. Read state and grouping are the bigger changes and can follow.

## Verified

- `build.py --only` for the seven boards importing the part and all 38 conduction boards after the Header change: exit 0; `board_fresh.py conduction-NotificationsOpen`: fresh.
- Rendered and looked at: Notifications (408 and 390), NotificationsOpen (1440 at 1170, NL and EN), NotificationsVoorJou, NotificationsEmpty, NotificationsLoading (1440), NotificationsPhone (390), Components block 14.
- `i18n.py extract --app conduction`, `check` (my catalogues clean; the 251 errors are the same on main), `index`.
- `git diff --name-only origin/main`: only conduction boards, thumbs, catalogues, `_common.json`, `index.json`, `screens.json`, `heights.json`. In `screens.json` only `conduction/*` boards, the conduction set and the new row changed; `_common.json` drops no key (the extract dropped 43 stale keys, 8 of them translated; I put them back) and changes no translated value; `heights.json` only conduction keys.
- `python3 -m unittest discover -s scripts/screens`: 38 of 39 pass. `test_aliases.MapTest.test_new_names_are_unique_and_never_old` fails on main too (1181 vs 1179 names in the alias map; no alias file is in this diff): inherited, not fixed here.
- Not run: `capabilities.py`, `components.py` (per the lane brief).

Boards:
- https://identity.conduction.nl/screens/boards/conduction-NotificationsOpen.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-NotificationsVoorJou.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-NotificationsEmpty.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-NotificationsLoading.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-NotificationsPhone.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-Notifications.html?ds=conduction

## Decisions for Ruben

1. Unread marker is coral-600 `#c64e0b`, not the KNVB bullet `#f36c21`: the marker also sits on the cobalt-50 "voor jou" row, where KNVB reaches 2.68 : 1. The kit's rule that KNVB is "only as the hex bullet" would otherwise apply.
2. "Voor jou" rows use the kit's selection vocabulary (cobalt-50 plus the straight rail) rather than a new tag. A read mention keeps the rail, so it still reads as "for you".
3. The dismiss cross replaces the time on hover (no layout shift); on the phone the cross is always visible and the time leads the meta line.
4. Footer: "Meldingen instellen" and "Wis gelezen" replace "Wis alle meldingen"; "Alles gelezen" sits in the head.
5. The 43 stale `_common.json` keys the extractor dropped were restored unchanged, per the lane brief; the coordinator may prefer to let them go.

AI assistance: this PR was produced with Claude Code (Fable 5.1) in a design lane; the human contributor reviews before merge.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
