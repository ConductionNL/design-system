Lane B of the Conduction flagship set: the client portal and the internal boards, drawn on the parts lane A merged in #1487 (Header, Sidebar, component sheet, mesh pattern, hex sizes, literal-to-role rules). Nothing of lane A's was redesigned; two portal parts were added and the component sheet got a block 11 for what the new boards needed.

## What was designed

Set `screens-src/conduction/`, rows `rowCnPortaal` and `rowCnIntern` in its `canvas.json`.

**Client portal, Mijn Conduction** (the customer: Fatima el Idrissi, informatiemanager of Gemeente Zuiddrecht):
- `PtHeader`, `PtFooter`: parts. White 72 px head with the mono organisation line (`data-sc-org`, `data-sc-org-default`), six menu items with kobalt counters, hex notification counter, kobalt hex avatar; the foot as a `<div role="contentinfo">` with system status.
- `PtSignIn`: kobalt half with mesh, promise and three white hex bullets; the sign-in card (organisation account, e-mail, second factor).
- `PtHome`: kobalt head band with mesh and the orange CTA, four key figures hanging over its edge, the environment with hex app icons and versions, open tickets with the agreement, the next step as a hex card, messages and the team at Conduction.
- `PtTickets`, `PtTicket`: list with tabs, filters, priority as hex badge, agreement bar per ticket, SLA card, month figures, the outage card on kobalt (orange hex and CTA); detail with the conversation as bubbles, system lines, reply box, details, paused agreement clock and a hex timeline.
- `PtDocuments`, `PtMessages`, `PtEnvironment`, `PtTeam`, `PtRequest`: folders with rail, invoice cards and the document list; two-pane messages; environment with facts, storage and users, thirty days of availability as blocks, apps with versions and update status, maintenance window, backups and change log; account and team with roles, switches and the Entra ID link; the request form in three hex steps with app tiles (chosen orange, already active grey) and the summary card.

**Internal environment:**
- `LpToday`: the Launchpad dashboard of a consultant: key figures, tasks, agenda with rail, customer tickets, customers, installs per day, team, news hex card.
- `PqCustomer`: the Pipelinq customer page in the shell: facts, contacts, environment chips, tickets, contact moments, trajectory hex card, next action, contract bar, our team.
- `FirstRun`: the empty workspace on day 1: welcome card with mesh and the emblem hex, four step cards, three empty widgets.
- The app switcher open is lane A's `AppMenu`; not redrawn.

`Components.dc.html` block 11 adds: key figure, step bar, agreement bar, timeline, conversation bubble, availability per day, app tile. `README.md` documents the two parts and the portal page skeleton.

## Brand sources and licence basis

Unchanged from lane A: `tokens.css` (theme-conduction-2026) and `brand/tokens.json`, EUPL-1.2, Conduction's own brand; Figtree and IBM Plex Mono (SIL OFL 1.1); the set's `tokens/README.md`. The new boards add no colour and no logo. Rules kept: `#c64e0b` is the accent role, one orange per component (on kobalt the icon hex and the primary CTA), KNVB orange only as the hex bullet, pointy-top hexes only, hairlines drawn cobalt-200 as the flattener key, no gradients or rgba on shapes, no coloured side border on a rounded element (rails are square-ended inset shadows), page foots as `<div>`.

## Contrast (WCAG 2.x)

Every pair is in `tokens/README.md`; the new boards reuse them. Added note there for two shapes:

| pair | ratio |
|---|---|
| white on cobalt `#21468b` (buttons, avatars, head band) | 9.08 : 1 |
| white on coral-600 `#c64e0b` (orange CTA, chosen app hex) | 4.67 : 1 |
| cobalt-700 `#152d5c` on white / cobalt-50 / cobalt-100 | 13.45 / 11.97 / 10.43 : 1 |
| cobalt-400 `#4d69a4` on white / cobalt-50 (muted, mono) | 5.42 / 4.83 : 1 |
| cobalt-600 `#1b3a75` on cobalt-100 (avatar initials) | 8.53 : 1 |
| coral-700 `#833307` on white (urgent text) | 9.4 : 1 |
| forest-700 `#2c5a2a` on white (success text) | 8.9 : 1 |
| cobalt-100 `#dce3f0` on cobalt (band lede, eyebrow) | 7.04 : 1 |
| forest-500 day block on white (shape) / coral-600 bad day | 4.4 / 4.67 : 1 |
| cobalt-400 icon on cobalt-100 disabled tile (shape) | 4.21 : 1 |

## Verified

- `python3 scripts/screens/build.py --only …` for all 23 boards of the set, exit 0; `board_fresh.py` fresh for every board (after merging `origin/main` with the VNG, Proxy Services and Office EU sets, no conflicts).
- Every board rendered headless at 1440 and looked at (`~/brand-lanes/conduction-b/.lane/*.png`); fixed what showed: overlap of the head band over the key figures, a badge inheriting the tile's hex size, folder label overflow, heights. `PtHome` and `PtTicket` also rendered at 390: like the rest of the set they are 1440 boards and do not reflow.
- `i18n.py extract --app conduction`, English filled for all 15 new or changed catalogues (names, dates, ids, amounts stay Dutch by decision), `i18n.py check` (only pre-existing warnings; 251 against 276 on main), `i18n.py index`.
- `capabilities.py --no-fetch --apps-dir ~/nextcloud-docker-dev/workspace/server/apps-extra` (no checkouts next to the lane clone), same inputs and shas as the committed file; `components.py` could not run: there is no `nextcloud-vue` checkout on this machine, `components.json` is untouched.
- `python3 -m unittest discover -s scripts/screens`: 38 of 39 pass; `test_aliases.MapTest.test_new_names_are_unique_and_never_old` fails on `screens-src/board-aliases.json`, which this branch does not touch (duplicates `SignIn` and `PqContactMoment`, inherited from main).

## Boards

- https://identity.conduction.nl/screens/boards/conduction-PtSignIn.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-PtHome.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-PtTicket.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-PtEnvironment.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-LpToday.html?ds=conduction
- https://identity.conduction.nl/screens/boards/conduction-PqCustomer.html?ds=conduction

## Decisions made without asking

- The portal's own head (`PtHeader`, white) instead of the site header or the kobalt app header: a customer should see at once that this is not the website and not the workspace. The kobalt comes back as the head band on the overview.
- The customer's logo on `PqCustomer` is an initials hex on white with a cobalt-100 edge (no Zuiddrecht mark exists); a real client mark goes on that white hex.
- The app switcher open is covered by lane A's `AppMenu`; no second board.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
