# One mail, one work package, one card: the what-could-be film

A demo movie about Nextcloud and OpenProject, designed on Ruben's brief of 6 December 2026. It plays as a product that exists. It carries no "concept" or "preview" label (Ruben says that in the mail he sends with it), so it never claims availability, a release date, a price or a customer. Design only: nothing here is built, seeded or recorded.

The format is workspace-demo's (`docs/MOVIES.md`): `movie.json` beside this file is the cast and the setup, `captions.en.json` and `captions.nl.json` the captions by scene key, `story.js` the fixtures that fill the boards, and the scene table below is what `movie.js` records, scene by scene, with the clicks, the mouse paths and the hold per scene. The storyboard frames are `storyboard.html` (one frame per key scene, `?frame=1` to `?frame=10` at 1440 x 900; `?board=Name` shows any board as the stage records it) and their stills in `frames/`.

## The setting

Decided 7 December 2026 (Ruben): the film plays in the Dutch central government's own environment. The workspace is the **Ministerie van Voorbeeldzaken**, the fictional ministry of workspace-demo's ministry demo (`demos/ministry`, domain `minvoorbeeldzaken.example`, cast in `movies/ministry/movie.json`), in the **rijkshuisstijl**: the design system `rijkshuisstijl` in `preview/screens/design-systems.json` (lintblauw and hemelblauw, the map of the Netherlands beside the ministry's name in the bar, RijksSans with Fira Sans as the web fallback). The Dutch name stays in the English film.

- Nextcloud with Mail (on the demo's GreenMail), Deck, Calendar and Contacts, the rijkshuisstijl theme (thematiq's `rijkshuisstijl` set), and the OpenProject integration app, linked;
- OpenProject with one project, **Implementatie Wdto**, its work packages, and the same users;
- the workplace bar's brand block reads "Ministerie van Voorbeeldzaken" over the app name, with the map logo, as the rijkshuisstijl set's `Header` board does.

In workspace-demo this is the ministry setup, `./demo up ministry --with projects --with deck` (`movie.json`: `setup`, `reset`), which already runs dossiq, pipelinq, PortalIQ, decidiq with Deck and Tasks, and launchpad. The film adds OpenProject linked to Nextcloud, as Zuiddrecht's profile has it, with a Wdto seed.

The project the film follows: **Implementatie Wdto**, the implementation of the Wet digitale toegang overheid (Wdto), the ministry demo's policy file. The work package: **PHASE #58412, Implementatieplan Wdto, fase 2**, in progress, assigned to Jesse, accountable Wouter, due 19 November (the Kamer debate). The thread: **Implementatieplan Wdto, fase 2: deadline Kamer**, six messages between Lieke, Wouter and Jesse in Wdto / Kamer. The Deck board: **Implementatie Wdto** with the lists To do, Doing and Done.

The Northwind round (6 December) is superseded: the boards' Northwind fixture text stays as drawn in the gallery, and the film writes the ministry over it through `story.js`.

## The cast

Chosen from the ministry demo's people (Wouter Dijkstra, Daan Mulder, Hans Koster, Annemiek Vos, Femke de Wit, Jesse Kramer, Lieke Brouwer, Sophie van Leeuwen, Yasmin Bouzid, Esther van Dam). Wouter is the demo's policy officer on the Wdto, so the mail and the Deck card are his; Jesse Kramer, who has no role in the demo's movies yet, becomes the project lead who works in OpenProject; Lieke Brouwer becomes the Kamer liaison, the colleague in Hans Koster's department (Informatie en Parlement) who writes the mail.

| Who | Role | In the film |
|---|---|---|
| **Wouter Dijkstra** | Policy officer, Ministerie van Voorbeeldzaken (actor `wouter`) | Works in Nextcloud: reads Lieke's mail, links it to its work package, makes the Deck card |
| **Jesse Kramer** | Project lead Implementatie Wdto (actor `jesse`) | Works in OpenProject: sees the mail and the card on the work package, moves the card |
| Lieke Brouwer | Kamer liaison, Informatie en Parlement | Writes the mail the film follows (lieke.brouwer@minvoorbeeldzaken.example); never on camera |
| Hans Koster | Head of department, Informatie en Parlement | Named in the thread and on the Deck board; never on camera |
| Daan Mulder | Legal adviser, Juridische Zaken | In the inbox and the OpenProject notifications |
| Yasmin Bouzid, Annemiek Vos | Policy officers | In the inbox and on the dashboard only |

Two actors, two windows, one clip each (as the KVK movie): Wouter's clip is the first eight scenes, Jesse's the last four.

## The thread

One mail does the whole loop. Lieke writes that the Kamercommissie has set the Wdto debate for 19 November, that the implementation plan for phase 2 has to be with the Kamer a week before, and asks whether the deadline in the plan can move to 12 November. Wouter links the thread to the work package it belongs to, #58412, and makes a Deck card for Lieke's request from the mail; the card keeps the mail and the work package. Jesse opens #58412 in OpenProject and sees the mail and the card on it. He moves the card to Done; the work package shows it.

Reordered from the brief: the card is created from the mail straight after the link (one gesture in Mail follows the other), and the two OpenProject beats sit together at the end, so the film is two halves: Wouter in Nextcloud, Jesse in OpenProject.

## The scenes

Every caption is in `captions.en.json` and `captions.nl.json` under its key. Hold is the card's reading time (1 s plus 0.35 s a word, at least 2 s) unless a longer hold is named; a longer hold is only for an action the viewer has to see. The pointer is the recorder's: it glides to every target in 0.6 to 0.9 s, rests, and presses with a pulse. Everything opens from a widget or a menu, never from a typed URL; loading happens off camera (`movie.visit`, `movie.ready`).

| # | Key | Caption (EN) | Caption (NL) | Points at | What happens on camera | Hold | Frame |
|---|---|---|---|---|---|---|---|
| 0 | | Connect intro (C1), 5.6 s | | | The intro, cut in by `cut.js` in place of the Conduction opening | | 1 |
| 1 | `login.start` | Wouter Dijkstra, policy officer at the Ministerie van Voorbeeldzaken, starts his day | Wouter Dijkstra, beleidsmedewerker bij het Ministerie van Voorbeeldzaken, begint zijn dag | | Login page in the rijkshuisstijl; Wouter types his name and password (visible), signs in; the dashboard loads off camera | 2.0 s | |
| 2 | `login.home` | His OpenProject work packages are on his Nextcloud dashboard | Zijn werkpakketten uit OpenProject staan op zijn Nextcloud-dashboard | the OpenProject widget | The dashboard: the Tasks widget lists #58412 and two more under Implementatie Wdto; the pointer rests on #58412 | 2.5 s | |
| 3 | `mail.new` | A new mail from Lieke Brouwer, the Kamer liaison, about the Wdto implementation plan | Een nieuwe mail van Lieke Brouwer, de Kamerliaison, over het implementatieplan Wdto | the thread in the list | Pointer to the inbox; the thread "Implementatieplan Wdto, fase 2: deadline Kamer" unread at the top with Lieke's name | 2.5 s | |
| 4 | `mail.read` | Phase 2 of the plan has to reach the Kamer a week earlier, Lieke writes | Fase 2 van het plan moet een week eerder naar de Kamer, schrijft Lieke | | Click the thread; it opens; the pointer rests on Lieke's last message | 3.0 s | 2 |
| 5 | `link.open` | Wouter links the mail to its work package | Wouter koppelt de mail aan het werkpakket waar hij bij hoort | the Link to work package button | Pointer to Link to work package in the thread toolbar, click; the link panel opens on the right, the list folds to its rail | 2.0 s | |
| 6 | `link.pick` | The picker finds the work package this mail belongs to: #58412 | De kiezer vindt het werkpakket bij deze mail: #58412 | the #58412 row | Wouter types "Wdto" (visible, 80 ms a key); the picker lists #58412 under In Implementatie Wdto, same people; click the row; click Link | 3.0 s | 3 |
| 7 | `link.done` | The mail belongs to #58412 now, and the work package sits next to it | De mail hoort nu bij #58412, en het werkpakket staat ernaast | the work package panel | The panel becomes the work package panel: #58412, in progress, Jesse, due 19 Nov, "Linked to the whole conversation"; the chip "1 work package, PHASE #58412" under the subject | 3.0 s | 4 |
| 8 | `deck.create` | From the message menu, Wouter makes a Deck card for Lieke's request | Vanuit het berichtmenu maakt Wouter een Deck-kaart van Liekes verzoek | the menu item | The thread scrolls to Lieke's last message off camera; pointer to its menu, click; New Deck card from this mail; the panel: title prefilled "Move the phase 2 deadline to 12 November", board Implementatie Wdto, list To do, the mail and #58412 already attached; Create card | 3.0 s, panel 2.0 s | 5 |
| 9 | `deck.card` | The card keeps the mail and the work package | De kaart houdt de mail en het werkpakket bij zich | the two references | Deck from the bar's apps menu; the board Implementatie Wdto; click the card in To do; the card opens with the mail and the work package under Linked | 3.5 s | 6 |
| 10 | `op.open` | Jesse Kramer, project lead, opens the work package in OpenProject | Jesse Kramer, projectleider, opent het werkpakket in OpenProject | | Jesse's window: OpenProject, project Implementatie Wdto, Work packages, #58412 (opened from the list, never a URL) | 2.5 s | |
| 11 | `op.linked` | In OpenProject, the work package shows the mail and the card | In OpenProject toont het werkpakket de mail en de kaart | the Nextcloud group | The work package page; the pointer rests on the Nextcloud group in the right column: Mail, Implementatieplan Wdto, fase 2: deadline Kamer, 6 messages, linked by Wouter; Deck, Move the phase 2 deadline to 12 November, To do | 3.5 s | 7 |
| 12 | `deck.move` | Jesse moves the card to Done | Jesse schuift de kaart naar Gereed | the Done list | Jesse's window: Deck from the apps menu; the board; the pointer drags the card from To do to Done (a visible drag, 1.2 s) | 2.5 s, drag 1.5 s | 8 |
| 13 | `op.reflect` | The work package reflects it: the card is done | Het werkpakket laat het zien: de kaart is gereed | the Deck row | Back in OpenProject (the tab he had): the Deck row reads Done, by Jesse Kramer today; the latest activity's first line is the move | 3.0 s | 9 |
| 14 | | Connect closing, 7.5 s | | | The closing proposed below, cut in by `cut.js` | | 10 |

Fourteen cards, about 45 s of body with the recorder's pacing, plus 5.6 s of intro and 7.5 s of closing: a little under a minute. The Dutch film uses the same scene table; its captions are the NL set and its story text is Dutch: the mails, the Deck cards and lists (Te doen, Bezig, Gereed), the work package's description, milestones and activity, through `story.js`'s Dutch set (`patch(doc, { lang: 'nl' })`, `storyboard.html?lang=nl`, the stage's `&lang=nl`). The controls and labels stay English, as the boards draw them and the ministry demo's `--lang en` run shows them. The deadline card is due on 12 November, the date it asks for.

Mouse paths, in the recorder's terms (`movie.js`):

- Scene 3: from the dashboard widget to the Unread mail widget's link (one glide), then down to the thread row.
- Scene 5: from Lieke's message up to the toolbar button (one glide); scene 6: across to the panel's search field (one glide), then down to the row, then to Link.
- Scene 8: down to the message menu, down to the item, across to Create card in the panel.
- Scene 9: up to the apps menu, to Deck, down to the card.
- Scene 12: a drag: press on the card, glide right across Doing into Done (1.2 s), release; the recorder's `page.mouse` drag with the pointer drawn.

## Staging

For every beat: what the viewer sees, and how it is made without a real integration. **REAL** works in today's software; **STAGED** is prepared. Nothing STAGED needs a code path that pretends: it is seeded data, or an October board (a page on identity.conduction.nl/screens or this repository, pixel-identical to the app by the twin canon) in the rijkshuisstijl look, filled with the seed and recorded as the screen.

How a board is put in the ministry's environment, in two layers that leave the board as drawn:

1. **The look**: the board page opened as `boards/<Name>.html?ds=rijkshuisstijl&look=rijk`. `?ds=` is the gallery's design system switch (`theme.js`): the rijkshuisstijl colours on every `--sc-*` role, the map logo on every `img[data-sc-logo]`, "Ministerie van Voorbeeldzaken" in every `[data-sc-org]` and wherever a board names its organisation. `?look=rijk` is new: it puts the `rijk` look on `<html data-sc-look>` in place of the set's `nldesign` and leaves the set's `square` shape unapplied, so `screens.css` sets the demo corners through the radius tokens (below) under the NL Design System element layer (bold button labels, a visible field edge, underlined links, a black focus ring).
2. **The fixtures**: `story.js` (`window.OP_CONNECT_STORY`), the ministry, its people, the project, the thread and the card as one object, and the rules that write them into the boards' text nodes, attributes and field values (`patch(doc, { board, state, actor })`). `state: 'done'` is `OpWorkPackageNextcloud`'s done state; `actor: 'jesse'` puts Jesse in the bar of the OpenProject half. `storyboard.html?board=<Name>` shows the result for any board; the stage loads the same file.

| # | Beat | What the viewer sees | How it is staged | |
|---|---|---|---|---|
| 1 | Login | The rijkshuisstijl login page and the sign-in | The demo's login; thematiq's rijkshuisstijl set (`screens-src/rijkshuisstijl/SignIn`) | REAL |
| 2 | Dashboard | The Tasks widget with #58412 | `integration_openproject`'s dashboard widget, fed by the seeded project | REAL |
| 3 | Inbox | Lieke's thread at the top, unread | Six messages seeded into GreenMail by `prep.sh` (the thread of `MlThread` as `story.js` writes it, dated); the inbox otherwise as the board draws it | REAL |
| 4 | The mail | Lieke's last message | The seeded message | REAL |
| 5 | Link to work package | The button, the panel | Today's Mail has no such button. The frame is the board `MlLinkWorkPackage` in the rijk look filled with the seed, recorded as the screen; the cut from the real thread to the board is a match cut on the same thread | STAGED |
| 6 | The picker | The one work package picker with #58412 | `WpPicker` in `MlLinkWorkPackage`, the seed's work package in it | STAGED |
| 7 | Linked | The chip and the work package panel | `MlThread` with `WpPanel`, as drawn in October, the seed's thread | STAGED |
| 8 | Deck card from the mail | The message menu with the item, the panel | `MlDeckCardFromMail`, drawn 7 December in the family of `MlEventFromMail`: the message menu open on the item, the panel with the card's title from the request, board, list, due date, assignee, and the mail and the work package already linked | STAGED, board drawn |
| 9 | The card | Deck, the card, its two references | The board and the card are seeded by `prep.sh` (Deck's API: board, lists, card, description). The work package reference is the OpenProject integration's link preview through the Smart Picker, real today. The mail reference is the one part that does not exist: a Mail link preview in the same shape, drawn in `storyboard.html` on the set's tokens; on the recording it is a link in the card's Linked block seeded as plain text, or the frame is drawn | REAL, one part STAGED |
| 10 | OpenProject | Jesse opens #58412 | The seeded project; OpenProject's own UI with the rijkshuisstijl theme (the twin plugin) | REAL |
| 11 | The work package shows both | The Nextcloud group: Mail and Deck rows | OpenProject has no such group. The frame is `OpWorkPackageNextcloud`, drawn 7 December: `OpWorkPackageOpen` with the group added after People, in the rijk look, filled with the seed, recorded as the screen | STAGED, board drawn |
| 12 | The move | Jesse drags the card to Done | Deck, the real drag | REAL |
| 13 | Reflected | The Deck row reads Done; the activity line | `OpWorkPackageNextcloud` with `state=done`: the row and the activity line | STAGED |

Six of the thirteen body beats are STAGED and one is half (9): the three link beats (5 to 7), the Deck-from-mail beat (8) and the two OpenProject beats (11, 13). The other six are the real apps on seeded data. The two boards those beats needed, `MlDeckCardFromMail` and `OpWorkPackageNextcloud`, are drawn and registered with the October boards (`screens-src/zuiddrecht/`, `apps/mail.json`, `apps/openproject.json`); frames 5, 7 and 9 are those boards in the rijk look.

### How the recording does it (workspace-demo `demos/ministry`, 7 December)

Built after the design, with one change. The canon draws Mail, Deck and OpenProject in the twin canon (the left rail, the workplace bar), and stock Mail 5.13 and Deck 1.18 do not look like that. A cut from a real screen to a board in the middle of the Mail scenes would show. So the login is the one real screen on camera. Beats 2 to 13 play on the demo's stage: one page at `/stage/` that holds every state as a board in its own preloaded frame, in the rijk look, filled with the seed by `story.js`. It shows the next state when the pointer clicks a real control of the board. The real thread and the real Deck board are seeded all the same (`snapshot/seed.sh`, `snapshot/deck.php`, `mail/`), so what the stage shows exists in the demo.

| # | Beat | On the stage (board page, `?ds=rijkshuisstijl&look=rijk`, `story.js` patch) | The click that leads there |
|---|---|---|---|
| 1 | Login | The demo's own login page (thematiq, rijkshuisstijl) | Wouter signs in; the stage loads off camera |
| 2 | Dashboard | `TbShell`, frame a: the Tasks widget with #58412 under Implementatie Wdto, the Unread mail widget with Lieke's thread | |
| 3 | Inbox | `MlInbox`: Lieke's thread unread at the top, no work package chip yet | *Open the inbox* in the Unread mail widget |
| 4 | The mail | `MlLinkWorkPackage` with its panel closed: the thread, Lieke's last message (`patch(doc, { board: 'MlLinkWorkPackage' })`) | The thread's row |
| 5 | Link to work package | `MlLinkWorkPackage`: the panel, the picker empty | *Link to work package* in the thread's toolbar |
| 6 | The picker | The same board: typing "Wdto" shows #58412 under In Implementatie Wdto | The #58412 row, then *Link* |
| 7 | Linked | `MlThread` with `WpPanel` | |
| 8 | Deck card from the mail | The message menu of Lieke's last message, then `MlDeckCardFromMail` with its panel | The message's *More actions*, *New Deck card from this mail*, then *Create card* (a toast confirms) |
| 9 | The card | The drawn Deck board (the storyboard's, on the set's tokens) and the card with the mail and #58412 under Linked | The bar's apps menu, *Deck*, the card |
| 10 | OpenProject | `OpWorkPackages` in Jesse's bar (`actor: 'jesse'`) | Jesse's half starts here, loaded off camera |
| 11 | The work package shows both | `OpWorkPackageNextcloud` (`actor: 'jesse'`) | The #58412 row |
| 12 | The move | The drawn Deck board in Jesse's bar; the card dragged from To do to Done | The bar's apps menu, *Deck*, a drag |
| 13 | Reflected | `OpWorkPackageNextcloud` with `state: 'done'`: the Deck row Done and the move as the latest activity | The bar's apps menu, *Work packages* |

The canon's bar has no app pins. So "the inbox" (scene 3) is the Unread mail widget's link, and "Deck" (scenes 9 and 12) is the bar's apps menu.

What `prep.sh` seeds, in order: the ministry's users in Nextcloud, OpenProject and Keycloak (the demo's accounts, Jesse Kramer among them); the project Implementatie Wdto and its work packages (#57990, #58412, #58102, #58390, #58231, #58301, #58441, #58440, #58455, as `OpWorkPackages` lists them in `story.js`'s words); the six mails of the thread plus the inbox's other conversations (from `MlThreadList` as patched), into Wouter's mailbox; the Deck board with its three lists and five cards, the deadline card with #58412 in its description through the Smart Picker; the rijkshuisstijl theme. It prints `WP_ID=58412`, `THREAD_SUBJECT`, `CARD_ID` and `BOARD_ID` for the scenes.

## Movie rules, applied

- Visible mouse travel and calm pacing: every click is the recorder's pointer; no scene holds under 2 s; the card's reading time rules.
- Everything opens via widgets and menus: Mail and Deck from the widgets and the apps menu, the thread from the list, the work package from the dashboard widget and from OpenProject's own list, the card from the board. No URL is typed on camera.
- No loading on camera: `movie.visit` and `movie.ready` for every navigation; the board pages load off camera too.
- The rijkshuisstijl: the set's colours, type and logo bar come from the design system `rijkshuisstijl` (`?ds=rijkshuisstijl`), never from a copy of a board. The logo is the set's own mock-up (`screens-src/rijkshuisstijl/logos/nederland-map*.svg`), the map of the Netherlands; no official Rijkslogo file is in this repository, and none is added.
- Square corners, Ruben's standing rule for every demo style, which overrides the boards: cards, panels, tabs, chips, badges and list rows at radius 0; buttons and fields 4 px; dialogs and menus keep theirs; no coloured accent border that bends round a rounded corner. It is applied through the tokens, not per element: `html[data-sc-look="rijk"]` in `preview/screens/screens.css` sets `--sc-radius: 4px`, `--sc-radius-lg: 0`, `--sc-radius-chip: 0` and `--sc-radius-field: 4px`, as the `demo` look does, and leaves `--sc-radius-dialog` at its root default of 10 px; `theme.js` leaves the set's `square` shape off when a look is asked for, so the dialogs keep their radius. The boards the film records take `--sc-radius-chip` on their chips, badges, list rows, message cards and tabs, `--sc-radius-field` on inputs and `--sc-radius-dialog` on menus, dialogs and popovers, each with its old radius as the fallback, so the gallery look is unchanged. The recorder opens every board page it records with `?ds=rijkshuisstijl&look=rijk`; the storyboard frames show the result.
- Every document that appears has a designed look: the two attachments (Implementatieplan-Wdto-fase-2.pdf, Mijlpalen-fase-2.xlsx) are seeded files with a cover and a sheet in the rijkshuisstijl (the `DocNota*` boards' A4 look); they appear as names with their badges, never opened.
- Captions: sentence case, no full stop at the end, no em-dashes; each card names the one thing to notice. The NL set says the same thing in Dutch, not a translation word for word.

## The closing

Decided 7 December 2026 (Ruben): the Connect closing, designed as a sister page, `preview/films/closing-connect/` (playable, with its board and a sound note per beat). Today every movie closes on "Built on Nextcloud" with a lead app, then the install board. This film does not: it has no Conduction app in it (Mail, Deck and OpenProject are the cast), so there is no lead cell, and the install board would say "Install it" about something that is not available, which the brief forbids.

**The Connect closing answers the intro.** Four bars (7.5 s), the same builder as the intro (`addConnect(film, { concept: 'C1', closing: true })`):

1. Bars 1 to 2: the plain field; the two logos step in pale, the Conduction cell turns orange and the current runs out to both; they power on on the bar 2 downbeat, the name under the cell on bar 3, exactly the intro's hold frame, so the film ends where it began.
2. Beat 3.3: one line under the bridge, white, Figtree 700 at 52 px: **Mail, Deck and OpenProject in one thread**. A claim about what the film showed, not about availability.
3. Bar 4 downbeat: **conduction.nl** in orange under it, 44 px (the bible's optional second line; the cell and the call are the frame's two oranges, the bible's exception on a cobalt ground), with the dry click that ends the film. Hold to 7.5 s.

Sound: the intro's electricity, settling into the hum, the dry click on the url, the hum fading to silence; no bed, no bell. Frame 10 in `storyboard.html` is the hold frame; the board is `board.html?film=closing-connect&v=A`.

The stacked Conduction lockup (the wordmark under the cell) is allowed in the Connect intro and this closing only.

## Not in this design

- No `prep.sh`, no `movie.js`, no `/stage/`: the scene table, the staging table and `story.js` are what they are written from.
- No OpenProject rijkshuisstijl theme for the twin plugin yet: beat 10 records OpenProject's own UI, which the plugin themes; the boards show the target.
