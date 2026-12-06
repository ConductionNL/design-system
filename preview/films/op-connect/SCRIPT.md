# One mail, one work package, one card: the what-could-be film

A demo movie about Nextcloud and OpenProject, designed on Ruben's brief of 6 December 2026. It plays as a product that exists. It carries no "concept" or "preview" label (Ruben says that in the mail he sends with it), so it never claims availability, a release date, a price or a customer. Design only: nothing here is built, seeded or recorded.

The format is workspace-demo's (`docs/MOVIES.md`): `movie.json` beside this file is the cast and the setup, `captions.en.json` the captions by scene key (a Dutch file follows later), and the scene table below is what `movie.js` records, scene by scene, with the clicks, the mouse paths and the hold per scene. The storyboard frames are `storyboard.html` (one frame per key scene, `?frame=1` to `?frame=10` at 1440 x 900) and their stills in `frames/`.

## The setting

A new demo workspace, **Northwind**: a small company that rolls out Nextcloud and OpenProject for public organisations, and runs its own projects in OpenProject next to Nextcloud Mail and Deck. It is the cast and the project the October boards already carry (`screens-src/zuiddrecht/Ml*`, `Wp*`, `Op*`), so the boards and the demo agree:

- Nextcloud with Mail (on the demo's GreenMail), Deck, Calendar and Contacts, the Northwind theme (thematiq), and the OpenProject integration app, linked;
- OpenProject with one project, **Northwind rollout Lyon**, its work packages, and the same users;
- the workplace bar's brand block reads "Northwind" over the app name, as the dossiq bar does.

In workspace-demo this is a new setup, `./demo up northwind` (`movie.json`: `setup`, `reset`), next to municipality, frankendesk and public-body. Zuiddrecht already runs OpenProject linked to Nextcloud, so the setup is Zuiddrecht's profile with a Northwind seed and the business setup's Deck.

The project the film follows: **Northwind rollout Lyon**, the rollout of Nextcloud and OpenProject for the city of Lyon. The work package: **FEATURE #58412, Link Nextcloud project folders on rollout**, in development, assigned to Tom, accountable Olivia, due 30 October. The thread: **Rollout plan phase 2, Lyon**, six messages between Marc, Olivia and Tom in Customers / Lyon. The Deck board: **Northwind rollout Lyon** with the lists To do, Doing and Done.

A question for Ruben before anything is seeded: the boards use a real city (Ville de Lyon, mairie-lyon.fr) as the fictional customer. The film makes no claim about it, but a made-up city (the way KVK's demo uses Bakkerij De Gouden Korst) would keep every name invented. Renaming it is a text change in the seed and the boards.

## The cast

| Who | Role | In the film |
|---|---|---|
| **Olivia Brandt** | Delivery lead, Northwind (actor `olivia`) | Works in Nextcloud: reads Marc's mail, links it to its work package, makes the Deck card |
| **Tom Achterberg** | Integration engineer, Northwind (actor `tom`) | Works in OpenProject: sees the mail and the card on the work package, moves the card |
| Marc Dubois | Project lead, Ville de Lyon | Writes the mail the film follows (marc.dubois@mairie-lyon.fr); never on camera |
| Priya Raman | Developer, Northwind | In the inbox and the OpenProject notifications |
| Jana Köhler | Project lead, Stadtwerke Kassel | In the inbox only |

Two actors, two windows, one clip each (as the KVK movie): Olivia's clip is the first eight scenes, Tom's the last four.

## The thread

One mail does the whole loop. Marc writes that phase 2 is go for 2 November and asks whether the kick-off can move to the afternoon. Olivia links the thread to the work package it belongs to, #58412, and makes a Deck card for Marc's request from the mail; the card keeps the mail and the work package. Tom opens #58412 in OpenProject and sees the mail and the card on it. He moves the card to Done; the work package shows it.

Reordered from the brief: the card is created from the mail straight after the link (one gesture in Mail follows the other), and the two OpenProject beats sit together at the end, so the film is two halves: Olivia in Nextcloud, Tom in OpenProject.

## The scenes

Every caption is in `captions.en.json` under its key. Hold is the card's reading time (1 s plus 0.35 s a word, at least 2 s) unless a longer hold is named; a longer hold is only for an action the viewer has to see. The pointer is the recorder's: it glides to every target in 0.6 to 0.9 s, rests, and presses with a pulse. Everything opens from a widget or a menu, never from a typed URL; loading happens off camera (`movie.visit`, `movie.ready`).

| # | Key | Caption | Points at | What happens on camera | Hold | Frame |
|---|---|---|---|---|---|---|
| 0 | | Connect intro (C1), 5.6 s | | The intro, cut in by `cut.js` in place of the Conduction opening | | 1 |
| 1 | `login.start` | Olivia Brandt, delivery lead at Northwind, starts her day | | Login page; Olivia types her name and password (visible), signs in; the dashboard loads off camera | 2.0 s | |
| 2 | `login.home` | Her OpenProject work packages are on her Nextcloud dashboard | the OpenProject widget | The dashboard: the OpenProject widget lists #58412 and two more; the pointer rests on #58412 | 2.5 s | |
| 3 | `mail.new` | A new mail from Marc Dubois in Lyon about the phase 2 rollout | the thread in the list | Pointer to Mail in the top bar, click; the inbox; the thread "Rollout plan phase 2, Lyon" unread at the top with Marc's name | 2.5 s | |
| 4 | `mail.read` | Phase 2 is go. Marc asks to move the kick-off to the afternoon | | Click the thread; it opens; the pointer rests on Marc's last message | 3.0 s | 2 |
| 5 | `link.open` | Olivia links the mail to its work package | the Link to work package button | Pointer to Link to work package in the thread toolbar, click; the link panel opens on the right, the list folds to its rail | 2.0 s | |
| 6 | `link.pick` | The picker finds the work package this mail belongs to: #58412 | the #58412 row | Olivia types "rollout" (visible, 80 ms a key); the picker lists #58412 under In Northwind rollout Lyon, same people; click the row; click Link | 3.0 s | 3 |
| 7 | `link.done` | The mail belongs to #58412 now, and the work package sits next to it | the work package panel | The panel becomes the work package panel: #58412, in development, Tom, due 30 Oct, "Linked to the whole conversation"; the chip "1 work package, FEATURE #58412" under the subject | 3.0 s | 4 |
| 8 | `deck.create` | From the message menu, Olivia makes a Deck card for Marc's request | the menu item | The thread scrolls to Marc's last message off camera; pointer to its menu, click; New Deck card from this mail; the small dialog: title prefilled "Move kick-off to the afternoon", board Northwind rollout Lyon, list To do, the mail and #58412 already attached; Create | 3.0 s, dialog 2.0 s | 5 |
| 9 | `deck.card` | The card keeps the mail and the work package | the two references | Pointer to Deck in the top bar, click; the board Northwind rollout Lyon; click the card in To do; the card opens with the mail and the work package under Linked | 3.5 s | 6 |
| 10 | `op.open` | Tom Achterberg, integration engineer, opens the work package in OpenProject | | Tom's window: OpenProject, project Northwind rollout Lyon, Work packages, #58412 (opened from the list, never a URL) | 2.5 s | |
| 11 | `op.linked` | In OpenProject, the work package shows the mail and the card | the Nextcloud group | The work package page; the pointer rests on the Nextcloud group in the right column: Mail, Rollout plan phase 2, Lyon, 6 messages, linked by Olivia; Deck, Move kick-off to the afternoon, To do | 3.5 s | 7 |
| 12 | `deck.move` | Tom moves the card to Done | the Done list | Tom's window: Deck via the top bar; the board; the pointer drags the card from To do to Done (a visible drag, 1.2 s) | 2.5 s, drag 1.5 s | 8 |
| 13 | `op.reflect` | The work package reflects it: the card is done | the Deck row | Back in OpenProject (the tab he had): the Deck row reads Done, by Tom Achterberg today; the latest activity's first line is the move | 3.0 s | 9 |
| 14 | | Connect closing, 7.5 s | | The closing proposed below, cut in by `cut.js` | | 10 |

Fourteen cards, about 45 s of body with the recorder's pacing, plus 5.6 s of intro and 7.5 s of closing: a little under a minute.

Mouse paths, in the recorder's terms (`movie.js`):

- Scene 3: from the dashboard widget to the Mail pin in the top bar (up and left, one glide), then down to the thread row.
- Scene 5: from Marc's message up to the toolbar button (one glide); scene 6: across to the panel's search field (one glide), then down to the row, then to Link.
- Scene 8: down to the message menu, down to the item, across to Create in the dialog.
- Scene 9: up to the Deck pin, down to the card.
- Scene 12: a drag: press on the card, glide right across Doing into Done (1.2 s), release; the recorder's `page.mouse` drag with the pointer drawn.

## Staging

For every beat: what the viewer sees, and how it is made without a real integration. **REAL** works in today's software; **STAGED** is prepared. Nothing STAGED needs a code path that pretends: it is seeded data, or an October board (a page on identity.conduction.nl/screens or this repository, pixel-identical to the app by the twin canon) filled with the seed and recorded as the screen.

| # | Beat | What the viewer sees | How it is staged | |
|---|---|---|---|---|
| 1 | Login | The Northwind login page and the sign-in | The demo's login; thematiq's Northwind set | REAL |
| 2 | Dashboard | The OpenProject widget with #58412 | `integration_openproject`'s dashboard widget, fed by the seeded project | REAL |
| 3 | Inbox | Marc's thread at the top, unread | Six messages seeded into GreenMail by `prep.sh` (the thread of `MlThread`, dated); the inbox otherwise as the board draws it | REAL |
| 4 | The mail | Marc's last message | The seeded message | REAL |
| 5 | Link to work package | The button, the panel | Today's Mail has no such button. The frame is the board `MlLinkWorkPackage` filled with the seed, recorded as the screen; the cut from the real thread to the board is a match cut on the same thread | STAGED |
| 6 | The picker | The one work package picker with #58412 | `WpPicker` in `MlLinkWorkPackage`, the seed's work package in it | STAGED |
| 7 | Linked | The chip and the work package panel | `MlThread` with `WpPanel`, as drawn in October, the seed's thread | STAGED |
| 8 | Deck card from the mail | The message menu with the item, the small dialog | A board that does not exist yet: `MlDeckCardFromMail`, the message menu of `MlMessageMenu` with one item added and a dialog in the family of `MlEventFromMail`. Draw it before recording | STAGED, board to draw |
| 9 | The card | Deck, the card, its two references | The board and the card are seeded by `prep.sh` (Deck's API: board, lists, card, description). The work package reference is the OpenProject integration's link preview through the Smart Picker, real today. The mail reference is the one part that does not exist: a Mail link preview in the same shape, drawn in `storyboard.html`; on the recording it is a link in the card's Linked block seeded as plain text, or the frame is drawn | REAL, one part STAGED |
| 10 | OpenProject | Tom opens #58412 | The seeded project; OpenProject's own UI with the Northwind theme (the twin plugin) | REAL |
| 11 | The work package shows both | The Nextcloud group: Mail and Deck rows | OpenProject has no such group. The frame is `OpWorkPackageOpen` with the group added (a board to draw: `OpWorkPackageNextcloud`), filled with the seed, recorded as the screen | STAGED, board to draw |
| 12 | The move | Tom drags the card to Done | Deck, the real drag | REAL |
| 13 | Reflected | The Deck row reads Done; the activity line | The same board as 11, the row and the activity line from the seed | STAGED |

Six of the thirteen body beats are STAGED and one is half (9): the three link beats (5 to 7), the Deck-from-mail beat (8) and the two OpenProject beats (11, 13). The other six are the real apps on seeded data. Two boards have to be drawn before recording (`MlDeckCardFromMail`, `OpWorkPackageNextcloud`); the storyboard frames 5 and 7 are their first sketch.

What `prep.sh` seeds, in order: the Northwind users in Nextcloud, OpenProject and Keycloak; the project and its work packages (#57990, #58412, #58102, #58390, #58231, #58301, #58441, as the picker lists them); the six mails of the thread plus the inbox's other conversations (from `MlThreadList`), into Olivia's mailbox; the Deck board with its three lists and five cards, the kick-off card with #58412 in its description through the Smart Picker; the Northwind theme. It prints `WP_ID=58412`, `THREAD_SUBJECT`, `CARD_ID` and `BOARD_ID` for the scenes.

## Movie rules, applied

- Visible mouse travel and calm pacing: every click is the recorder's pointer; no scene holds under 2 s; the card's reading time rules.
- Everything opens via widgets and menus: Mail and Deck from the top bar pins, the thread from the list, the work package from the dashboard widget and from OpenProject's own list, the card from the board. No URL is typed on camera.
- No loading on camera: `movie.visit` and `movie.ready` for every navigation; the board pages load off camera too.
- Square corners in the demo style: the recorded boards get `--sc-radius-lg: 0` (cards, panels, tabs) and `--sc-radius: 4px` (buttons, fields) injected before the shot; dialogs keep theirs. The storyboard frames show this.
- Every document that appears has a designed look: the two attachments (Rollout-plan-phase-2.pdf, oidc-client-settings.xlsx) are seeded files with a cover and a sheet in the Northwind look; they appear as names with their badges, never opened.
- Captions: sentence case, no full stop at the end, no em-dashes; each card names the one thing to notice.

## The closing

Today every movie closes on "Built on Nextcloud" with a lead app, then the install board. This film should not: it has no Conduction app in it (Mail, Deck and OpenProject are the cast), so there is no lead cell, and the install board would say "Install it" about something that is not available, which the brief forbids.

**Proposal: a Connect closing that answers the intro.** Four bars (7.5 s), the same builder as the intro:

1. Bars 1 to 2: the plain field; the two logos step in pale, the Conduction cell turns orange and the current runs out to both; they power on on the bar 2 downbeat, the name under the cell on bar 3, exactly the intro's hold frame, so the film ends where it began.
2. Bar 3: one line under the three marks, white, 44 px: **Mail, Deck and OpenProject in one thread**. A claim about what the film showed, not about availability.
3. Bar 4: **conduction.nl** in orange under it (the bible's optional second line; the one orange of the frame is the cell, so the url takes coral-600 if both are on screen, or the cell steps to white first). Hold, then a dry click to end.

Sound: the intro's electricity, settling into the hum and a final dry click; no bed, no bell. Frame 10 in `storyboard.html` is the hold frame.

If Ruben would rather keep the house closing, the honest version is "Built on Nextcloud" with Nextcloud's own apps as the ring (Mail and Deck lit, the rest at half strength) and no lead cell, and no install board after it. It is weaker: it says nothing about OpenProject.

## Not in this design

- No Dutch captions yet (`captions.nl.json` follows later, per the brief).
- No `prep.sh`, no `movie.js`: the scene table and the seed list above are what they are written from.
- The two boards to draw (`MlDeckCardFromMail`, `OpWorkPackageNextcloud`) are sketched in frames 5 and 7, not built as `.dc.html` boards.
