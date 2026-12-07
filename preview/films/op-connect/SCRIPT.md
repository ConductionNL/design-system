# One mail, one work package, one card: the what-could-be film

A demo movie about Nextcloud and OpenProject, designed on Ruben's brief of 6 December 2026. It plays as a product that exists. It carries no "concept" or "preview" label (Ruben says that in the mail he sends with it), so it never claims availability, a release date, a price or a customer. Design only: nothing here is built, seeded or recorded.

The format is workspace-demo's (`docs/MOVIES.md`): `movie.json` beside this file is the cast and the setup, `captions.en.json` the captions by scene key (a Dutch file follows later), and the scene table below is what `movie.js` records, scene by scene, with the clicks, the mouse paths and the hold per scene. The storyboard frames are `storyboard.html` (one frame per key scene, `?frame=1` to `?frame=10` at 1440 x 900) and their stills in `frames/`.

## The setting

A new demo workspace, **Northwind**: a small company that rolls out Nextcloud and OpenProject for public organisations, and runs its own projects in OpenProject next to Nextcloud Mail and Deck. Its customer in this film is the **Ministerie van Voorbeeldzaken**, the fictional ministry of workspace-demo's ministry demo (`demos/ministry`, domain `minvoorbeeldzaken.example`); the Dutch name stays in the English film. It is the cast and the project the October boards already carry (`screens-src/zuiddrecht/Ml*`, `Wp*`, `Op*`), so the boards and the demo agree:

- Nextcloud with Mail (on the demo's GreenMail), Deck, Calendar and Contacts, the Northwind theme (thematiq), and the OpenProject integration app, linked;
- OpenProject with one project, **Northwind rollout Voorbeeldzaken**, its work packages, and the same users;
- the workplace bar's brand block reads "Northwind" over the app name, as the dossiq bar does.

In workspace-demo this is a new setup, `./demo up northwind` (`movie.json`: `setup`, `reset`), next to municipality, frankendesk and public-body. Zuiddrecht already runs OpenProject linked to Nextcloud, so the setup is Zuiddrecht's profile with a Northwind seed and the business setup's Deck.

The project the film follows: **Northwind rollout Voorbeeldzaken**, the rollout of Nextcloud and OpenProject for the ministry. The work package: **FEATURE #58412, Link Nextcloud project folders on rollout**, in development, assigned to Tom, accountable Olivia, due 30 October. The thread: **Rollout plan phase 2, Voorbeeldzaken**, six messages between Bas, Olivia and Tom in Customers / Voorbeeldzaken. The Deck board: **Northwind rollout Voorbeeldzaken** with the lists To do, Doing and Done.

Decided 7 December 2026 (Ruben): the customer is the fictional ministry, not a real city. The October boards (`Ml*`, `Cl*`, `Tb*`, `Wp*`, `Op*`) and their fixture text were renamed with it: Northwind rollout Voorbeeldzaken, Customers / Voorbeeldzaken, bas.hendriks@minvoorbeeldzaken.example. Bas Hendriks is new to the ministry demo's cast (Wouter Dijkstra, Daan Mulder, Hans Koster, Annemiek Vos, Femke de Wit, Jesse Kramer, Lieke Brouwer, Sophie van Leeuwen, Yasmin Bouzid, Esther van Dam), so no name clashes.

## The cast

| Who | Role | In the film |
|---|---|---|
| **Olivia Brandt** | Delivery lead, Northwind (actor `olivia`) | Works in Nextcloud: reads Bas's mail, links it to its work package, makes the Deck card |
| **Tom Achterberg** | Integration engineer, Northwind (actor `tom`) | Works in OpenProject: sees the mail and the card on the work package, moves the card |
| Bas Hendriks | Projectleider, Ministerie van Voorbeeldzaken | Writes the mail the film follows (bas.hendriks@minvoorbeeldzaken.example); never on camera |
| Priya Raman | Developer, Northwind | In the inbox and the OpenProject notifications |
| Jana Köhler | Project lead, Stadtwerke Kassel | In the inbox only |

Two actors, two windows, one clip each (as the KVK movie): Olivia's clip is the first eight scenes, Tom's the last four.

## The thread

One mail does the whole loop. Bas writes that phase 2 is go for 2 November and asks whether the kick-off can move to the afternoon. Olivia links the thread to the work package it belongs to, #58412, and makes a Deck card for Bas's request from the mail; the card keeps the mail and the work package. Tom opens #58412 in OpenProject and sees the mail and the card on it. He moves the card to Done; the work package shows it.

Reordered from the brief: the card is created from the mail straight after the link (one gesture in Mail follows the other), and the two OpenProject beats sit together at the end, so the film is two halves: Olivia in Nextcloud, Tom in OpenProject.

## The scenes

Every caption is in `captions.en.json` under its key. Hold is the card's reading time (1 s plus 0.35 s a word, at least 2 s) unless a longer hold is named; a longer hold is only for an action the viewer has to see. The pointer is the recorder's: it glides to every target in 0.6 to 0.9 s, rests, and presses with a pulse. Everything opens from a widget or a menu, never from a typed URL; loading happens off camera (`movie.visit`, `movie.ready`).

| # | Key | Caption | Points at | What happens on camera | Hold | Frame |
|---|---|---|---|---|---|---|
| 0 | | Connect intro (C1), 5.6 s | | The intro, cut in by `cut.js` in place of the Conduction opening | | 1 |
| 1 | `login.start` | Olivia Brandt, delivery lead at Northwind, starts her day | | Login page; Olivia types her name and password (visible), signs in; the dashboard loads off camera | 2.0 s | |
| 2 | `login.home` | Her OpenProject work packages are on her Nextcloud dashboard | the OpenProject widget | The dashboard: the OpenProject widget lists #58412 and two more; the pointer rests on #58412 | 2.5 s | |
| 3 | `mail.new` | A new mail from Bas Dubois in Voorbeeldzaken about the phase 2 rollout | the thread in the list | Pointer to Mail in the top bar, click; the inbox; the thread "Rollout plan phase 2, Voorbeeldzaken" unread at the top with Bas's name | 2.5 s | |
| 4 | `mail.read` | Phase 2 is go. Bas asks to move the kick-off to the afternoon | | Click the thread; it opens; the pointer rests on Bas's last message | 3.0 s | 2 |
| 5 | `link.open` | Olivia links the mail to its work package | the Link to work package button | Pointer to Link to work package in the thread toolbar, click; the link panel opens on the right, the list folds to its rail | 2.0 s | |
| 6 | `link.pick` | The picker finds the work package this mail belongs to: #58412 | the #58412 row | Olivia types "rollout" (visible, 80 ms a key); the picker lists #58412 under In Northwind rollout Voorbeeldzaken, same people; click the row; click Link | 3.0 s | 3 |
| 7 | `link.done` | The mail belongs to #58412 now, and the work package sits next to it | the work package panel | The panel becomes the work package panel: #58412, in development, Tom, due 30 Oct, "Linked to the whole conversation"; the chip "1 work package, FEATURE #58412" under the subject | 3.0 s | 4 |
| 8 | `deck.create` | From the message menu, Olivia makes a Deck card for Bas's request | the menu item | The thread scrolls to Bas's last message off camera; pointer to its menu, click; New Deck card from this mail; the small dialog: title prefilled "Move kick-off to the afternoon", board Northwind rollout Voorbeeldzaken, list To do, the mail and #58412 already attached; Create | 3.0 s, dialog 2.0 s | 5 |
| 9 | `deck.card` | The card keeps the mail and the work package | the two references | Pointer to Deck in the top bar, click; the board Northwind rollout Voorbeeldzaken; click the card in To do; the card opens with the mail and the work package under Linked | 3.5 s | 6 |
| 10 | `op.open` | Tom Achterberg, integration engineer, opens the work package in OpenProject | | Tom's window: OpenProject, project Northwind rollout Voorbeeldzaken, Work packages, #58412 (opened from the list, never a URL) | 2.5 s | |
| 11 | `op.linked` | In OpenProject, the work package shows the mail and the card | the Nextcloud group | The work package page; the pointer rests on the Nextcloud group in the right column: Mail, Rollout plan phase 2, Voorbeeldzaken, 6 messages, linked by Olivia; Deck, Move kick-off to the afternoon, To do | 3.5 s | 7 |
| 12 | `deck.move` | Tom moves the card to Done | the Done list | Tom's window: Deck via the top bar; the board; the pointer drags the card from To do to Done (a visible drag, 1.2 s) | 2.5 s, drag 1.5 s | 8 |
| 13 | `op.reflect` | The work package reflects it: the card is done | the Deck row | Back in OpenProject (the tab he had): the Deck row reads Done, by Tom Achterberg today; the latest activity's first line is the move | 3.0 s | 9 |
| 14 | | Connect closing, 7.5 s | | The closing proposed below, cut in by `cut.js` | | 10 |

Fourteen cards, about 45 s of body with the recorder's pacing, plus 5.6 s of intro and 7.5 s of closing: a little under a minute.

Mouse paths, in the recorder's terms (`movie.js`):

- Scene 3: from the dashboard widget to the Mail pin in the top bar (up and left, one glide), then down to the thread row.
- Scene 5: from Bas's message up to the toolbar button (one glide); scene 6: across to the panel's search field (one glide), then down to the row, then to Link.
- Scene 8: down to the message menu, down to the item, across to Create in the dialog.
- Scene 9: up to the Deck pin, down to the card.
- Scene 12: a drag: press on the card, glide right across Doing into Done (1.2 s), release; the recorder's `page.mouse` drag with the pointer drawn.

## Staging

For every beat: what the viewer sees, and how it is made without a real integration. **REAL** works in today's software; **STAGED** is prepared. Nothing STAGED needs a code path that pretends: it is seeded data, or an October board (a page on identity.conduction.nl/screens or this repository, pixel-identical to the app by the twin canon) filled with the seed and recorded as the screen.

| # | Beat | What the viewer sees | How it is staged | |
|---|---|---|---|---|
| 1 | Login | The Northwind login page and the sign-in | The demo's login; thematiq's Northwind set | REAL |
| 2 | Dashboard | The OpenProject widget with #58412 | `integration_openproject`'s dashboard widget, fed by the seeded project | REAL |
| 3 | Inbox | Bas's thread at the top, unread | Six messages seeded into GreenMail by `prep.sh` (the thread of `MlThread`, dated); the inbox otherwise as the board draws it | REAL |
| 4 | The mail | Bas's last message | The seeded message | REAL |
| 5 | Link to work package | The button, the panel | Today's Mail has no such button. The frame is the board `MlLinkWorkPackage` filled with the seed, recorded as the screen; the cut from the real thread to the board is a match cut on the same thread | STAGED |
| 6 | The picker | The one work package picker with #58412 | `WpPicker` in `MlLinkWorkPackage`, the seed's work package in it | STAGED |
| 7 | Linked | The chip and the work package panel | `MlThread` with `WpPanel`, as drawn in October, the seed's thread | STAGED |
| 8 | Deck card from the mail | The message menu with the item, the panel | `MlDeckCardFromMail`, drawn 7 December in the family of `MlEventFromMail`: the message menu open on the item, the panel with the card's title from the subject, board, list, due date, assignee, and the mail and the work package already linked | STAGED, board drawn |
| 9 | The card | Deck, the card, its two references | The board and the card are seeded by `prep.sh` (Deck's API: board, lists, card, description). The work package reference is the OpenProject integration's link preview through the Smart Picker, real today. The mail reference is the one part that does not exist: a Mail link preview in the same shape, drawn in `storyboard.html`; on the recording it is a link in the card's Linked block seeded as plain text, or the frame is drawn | REAL, one part STAGED |
| 10 | OpenProject | Tom opens #58412 | The seeded project; OpenProject's own UI with the Northwind theme (the twin plugin) | REAL |
| 11 | The work package shows both | The Nextcloud group: Mail and Deck rows | OpenProject has no such group. The frame is `OpWorkPackageNextcloud`, drawn 7 December: `OpWorkPackageOpen` with the group added after People, filled with the seed, recorded as the screen | STAGED, board drawn |
| 12 | The move | Tom drags the card to Done | Deck, the real drag | REAL |
| 13 | Reflected | The Deck row reads Done; the activity line | `OpWorkPackageNextcloud` with `state=done`: the row and the activity line | STAGED |

Six of the thirteen body beats are STAGED and one is half (9): the three link beats (5 to 7), the Deck-from-mail beat (8) and the two OpenProject beats (11, 13). The other six are the real apps on seeded data. The two boards those beats needed, `MlDeckCardFromMail` and `OpWorkPackageNextcloud`, are drawn and registered with the October boards (`screens-src/zuiddrecht/`, `apps/mail.json`, `apps/openproject.json`); frames 5, 7 and 9 are those boards.

### How the recording does it (workspace-demo `demos/northwind`, 7 December)

Built after the design, with one change. The canon draws Mail, Deck and OpenProject in the twin canon (the left rail, the workplace bar), and stock Mail 5.13 and Deck 1.18 do not look like that. A cut from a real screen to a board in the middle of the Mail scenes would show. So the login is the one real screen on camera. Beats 2 to 13 play on the demo's stage: one page at `/stage/` that holds every state as a board in its own preloaded frame, filled with the seed. It shows the next state when the pointer clicks a real control of the board. The real thread and the real Deck board are seeded all the same (`snapshot/seed.sh`, `snapshot/deck.php`, `mail/`), so what the stage shows exists in the demo.

| # | Beat | On the stage | The click that leads there |
|---|---|---|---|
| 1 | Login | The demo's own login page (thematiq, Northwind) | Olivia signs in; the stage loads off camera |
| 2 | Dashboard | `TbShell`, frame a: the work package widget with #58412, the Unread mail widget with Bas's thread | |
| 3 | Inbox | `MlInbox`: Bas's thread unread at the top, no work package chip yet | *Open the inbox* in the Unread mail widget |
| 4 | The mail | `MlLinkWorkPackage` with its panel closed: the thread, Bas's last message | The thread's row |
| 5 | Link to work package | `MlLinkWorkPackage`: the panel, the picker empty | *Link to work package* in the thread's toolbar |
| 6 | The picker | The same board: typing "rollout" shows #58412 under In Northwind rollout Voorbeeldzaken | The #58412 row, then *Link* |
| 7 | Linked | `MlThread` with `WpPanel` | |
| 8 | Deck card from the mail | The message menu of Bas's last message, then `MlDeckCardFromMail` with its panel | The message's *More actions*, *New Deck card from this mail*, then *Create card* (a toast confirms) |
| 9 | The card | The drawn Deck board (the storyboard's, in the canon's tokens) and the card with the mail and #58412 under Linked | The bar's apps menu, *Deck*, the card |
| 10 | OpenProject | `OpWorkPackages` in Tom's bar | Tom's half starts here, loaded off camera |
| 11 | The work package shows both | `OpWorkPackageNextcloud` | The #58412 row |
| 12 | The move | The drawn Deck board; the card dragged from To do to Done | The bar's apps menu, *Deck*, a drag |
| 13 | Reflected | `OpWorkPackageNextcloud` with the Deck row Done and the move as the latest activity | The bar's apps menu, *Work packages* |

The canon's bar has no app pins. So "Mail in the top bar" (scene 3) is the Unread mail widget's link, and "Deck in the top bar" (scenes 9 and 12) is the bar's apps menu.

What `prep.sh` seeds, in order: the Northwind users in Nextcloud, OpenProject and Keycloak; the project and its work packages (#57990, #58412, #58102, #58390, #58231, #58301, #58441, as the picker lists them); the six mails of the thread plus the inbox's other conversations (from `MlThreadList`), into Olivia's mailbox; the Deck board with its three lists and five cards, the kick-off card with #58412 in its description through the Smart Picker; the Northwind theme. It prints `WP_ID=58412`, `THREAD_SUBJECT`, `CARD_ID` and `BOARD_ID` for the scenes.

## Movie rules, applied

- Visible mouse travel and calm pacing: every click is the recorder's pointer; no scene holds under 2 s; the card's reading time rules.
- Everything opens via widgets and menus: Mail and Deck from the top bar pins, the thread from the list, the work package from the dashboard widget and from OpenProject's own list, the card from the board. No URL is typed on camera.
- No loading on camera: `movie.visit` and `movie.ready` for every navigation; the board pages load off camera too.
- Square corners, Ruben's standing rule for every demo style, which overrides the boards: cards, panels, tabs, chips, badges and list rows at radius 0; buttons and fields 4 px; dialogs and menus keep theirs; no coloured accent border that bends round a rounded corner. It is applied through the tokens, not per element: `html[data-sc-look="demo"]` in `preview/screens/screens.css` sets `--sc-radius: 4px`, `--sc-radius-lg: 0`, `--sc-radius-chip: 0` and `--sc-radius-field: 4px`, and leaves `--sc-radius-dialog` at its root default of 10 px. The boards the film records take `--sc-radius-chip` on their chips, badges, list rows, message cards and tabs, `--sc-radius-field` on inputs and `--sc-radius-dialog` on menus, dialogs and popovers, each with its old radius as the fallback, so the gallery look is unchanged. The recorder sets `data-sc-look="demo"` on every board page it records; the storyboard frames show the result.
- Every document that appears has a designed look: the two attachments (Rollout-plan-phase-2.pdf, oidc-client-settings.xlsx) are seeded files with a cover and a sheet in the Northwind look; they appear as names with their badges, never opened.
- Captions: sentence case, no full stop at the end, no em-dashes; each card names the one thing to notice.

## The closing

Decided 7 December 2026 (Ruben): the Connect closing, designed as a sister page, `preview/films/closing-connect/` (playable, with its board and a sound note per beat). Today every movie closes on "Built on Nextcloud" with a lead app, then the install board. This film does not: it has no Conduction app in it (Mail, Deck and OpenProject are the cast), so there is no lead cell, and the install board would say "Install it" about something that is not available, which the brief forbids.

**The Connect closing answers the intro.** Four bars (7.5 s), the same builder as the intro (`addConnect(film, { concept: 'C1', closing: true })`):

1. Bars 1 to 2: the plain field; the two logos step in pale, the Conduction cell turns orange and the current runs out to both; they power on on the bar 2 downbeat, the name under the cell on bar 3, exactly the intro's hold frame, so the film ends where it began.
2. Beat 3.3: one line under the bridge, white, Figtree 700 at 52 px: **Mail, Deck and OpenProject in one thread**. A claim about what the film showed, not about availability.
3. Bar 4 downbeat: **conduction.nl** in orange under it, 44 px (the bible's optional second line; the cell and the call are the frame's two oranges, the bible's exception on a cobalt ground), with the dry click that ends the film. Hold to 7.5 s.

Sound: the intro's electricity, settling into the hum, the dry click on the url, the hum fading to silence; no bed, no bell. Frame 10 in `storyboard.html` is the hold frame; the board is `board.html?film=closing-connect&v=A`.

The stacked Conduction lockup (the wordmark under the cell) is allowed in the Connect intro and this closing only.

## Not in this design

- No Dutch captions yet (`captions.nl.json` follows later, per the brief).
- No `prep.sh`, no `movie.js`: the scene table and the seed list above are what they are written from.
