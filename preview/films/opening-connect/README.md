# The Connect intro: three concepts, C1 chosen

A second opening, next to the Conduction opening every demo movie starts with today. Only films about Nextcloud and OpenProject use it. It shows the Nextcloud logo and the OpenProject logo, each with its wordmark, and Conduction connecting the two with the current, the motif born in the Conduction opening. Designed on Ruben's brief of 6 December 2026; on 7 December Ruben chose **C1, the bridge**, as the intro. C2 and C3 stay here as the study. Nothing is rendered into a movie yet.

- Play: `index.html?c=C1`, `?c=C2`, `?c=C3` (`&handover` for the version a film gets, the marks leaving and the field settling to the handover ground). `mix.mp3` on the page is C1's sound, scored from its cues with `scripts/films/score.mjs`.
- Boards: `../board.html?film=opening-connect&v=C1` (C2, C3), seven key frames each with timestamps, motion and a sound note per beat, drawn by the concept's own builder so an approved still is the frame the animation passes through.
- Code: `concepts.js` (the three concepts, their cues and `addConnect(film, { at, concept })`), `film.js` (the page), `boards/*/board.js`.

## The grammar they share

Three bars at 128 BPM, 5.625 s, 135 frames at 24 fps, like the Conduction opening, so the handover timing is the same for every film. Unvoiced. A gentle first second: frame 1 is composed, nothing moves before beat 1.2 (0.47 s). Big moments on the downbeats: the circuit closes on 2.1 (1.875 s), the name on 3.1 (3.75 s), the exit from 5.25 s, the last frame plain field. One orange: the Conduction cell. Fronts are circles. A pointy-top hex is never rotated; a flip is a width going to nothing and back. The end is a dry click, no bell. The sound is the opening's electricity: hum, crackle, arcs, dry clicks, a dry power-on.

Logos are never redrawn, recoloured, distorted or cut into hexes. They arrive and leave by opacity steps and a uniform spring only. The cells behind a logo and its clear space are not drawn while it stands (the round-28d clean ground) and flip back in on the handover, after the logo is gone. Nextcloud's logo is the official stacked white logo from Nextcloud's press page (`brand/assets/nextcloud/`, with Nextcloud's rules), with clear space half the mark's height on all sides; OpenProject's is `screens-src/openproject/logos/logo-wit.svg`. Conduction is one cell in the honeycomb, the one the current runs through, smaller than either partner logo: the connector, never a third logo in the row.

The current here is the opening's current (a travelling front that charges cells white and lets them decay in steps), not the travelling wire of `current-motif/`, which round 28 retired.

## C1: the bridge

The two logos stand left and right on the field, pale. On beat 1.3 the cell between them turns orange with the Conduction avatar and the current runs out from it both ways; it reaches both logos on the bar 2 downbeat and they power on together. The row of cells between the logos stays lit as the live wire, sparks running along it; the name powers on under the cell on bar 3 as a label.

Why it reads "Conduction connects Nextcloud and OpenProject" in under two seconds: both partner names are on frame 1, and the only thing that moves in the first bar is the orange cell between them sending the current out to both. By 1.9 s the circuit has closed with the partners lit from the middle, before the name has even arrived.

## C2: the meeting

The logos stand apart on a diagonal, Nextcloud top left and OpenProject bottom right. On beat 1.2 a current leaves each of them; the two fronts travel toward each other and meet in the centre on the bar 2 downbeat, where the cell turns over to the Conduction avatar on orange and both logos power on. The canonical lockup (avatar flush left of the wordmark) powers on at the meeting point on bar 3.

Why it reads in under two seconds: the two currents visibly come from the two partners, and the thing that appears where they meet is Conduction. The meeting itself is the message, and it lands on 1.9 s.

## C3: the journey

The camera starts on the Nextcloud logo alone. A current leaves it and the camera follows; the cell it reaches on the bar 2 downbeat turns orange with the Conduction avatar, the current runs on while the camera pulls out, and on beat 2.4 it reaches OpenProject, so all three stand in the frame. On beat 3.3 a return pulse runs back from OpenProject to Nextcloud through Conduction: the circuit carries both ways. The name powers on under the cell on bar 3.

Why it reads in under two seconds: the viewer starts inside Nextcloud, the workspace they know, and sees the current go out from it and arrive at Conduction on the downbeat. Honestly, OpenProject only powers on at 3.3 s, so C3 tells the sentence in order rather than at a glance; its strength is the journey, not the two-second test.

## Chosen: C1

Ruben picked C1 on 7 December 2026, on this reasoning: C1 is the pick. It passes the two-second test with the most margin (both names on frame 1, the connector lit in the middle at 0.9 s, the circuit closed at 1.9 s), it is symmetrical (neither partner comes first, the current goes to both at once), it keeps every brand rule with room to spare (both logos on clean ground with their clear space, in the safe box, never crossed), and it is the closest relative of the Conduction opening (the same field, the same current, the same orange cell, the same name on bar 3), so a viewer who knows the house sting reads this one as the same sting with two partners in it. C2 has the strongest metaphor but puts the logos near the corners, where the field recedes, and its diagonal fights the lockup. C3 is the most cinematic and the weakest at a glance, and it is the one concept that cannot end on the handover contract's zoom without a whip pan (it ends on the plain field at zoom 0.93; see `cameraC3` in `concepts.js`).

## The stacked lockup

In C1 (and C3) the Conduction wordmark stands under the avatar's cell, at 0.62 of the horizontal lockup's wordmark height: a stacked lockup. Ruben allowed it on 7 December 2026 for two places only, the Connect intro and the Connect closing (`../closing-connect/`). Everywhere else the lockup is the canonical one, the avatar flush left of the wordmark.

## What is not here

No MP4 and no delivery master yet. The mix on the page is a working score of C1 for listening, not a delivery mix. `workspace-demo/movies/assets/render.sh` renders C1 the way it renders the Conduction opening (`index.html?c=C1&handover`); the closing that answers it is `../closing-connect/`.
