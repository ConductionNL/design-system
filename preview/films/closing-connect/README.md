# The Connect closing

The piece that ends every film about Nextcloud and OpenProject, answering the Connect intro (Ruben, 7 December 2026). It replaces "Built on Nextcloud" and the install board for these films: there is no Conduction app in them to be the lead cell, and an install board would say "Install it" about something that is not available.

- Play: `index.html` (7.5 s, 4 bars at 128 BPM); `index.html?nl` for the Dutch line, **Mail, Deck en OpenProject in één draad** (`CLOSING_LINE` in `../opening-connect/concepts.js`). Board: `../board.html?film=closing-connect&v=A`, six key frames with a sound note per beat.
- Motion: C1's bridge for three bars (the cell on 1.3, the circuit on 2.1, the name on 3.1), held 70 world units higher; on beat 3.3 the line **Mail, Deck and OpenProject in one thread** rises under it in white; on the bar 4 downbeat **conduction.nl** in orange with the dry click that ends the film; the hum fades to silence. Nothing leaves: the last frame is the hold.
- Code: `../opening-connect/concepts.js` in closing mode (`addConnect(film, { concept: 'C1', closing: true })`, `CLOSING_T`), `film.js`, `boards/A/board.js`.

Rules it keeps: one line, sentence case, no full stop, no claim of availability, a date, a price or a customer; the cell and the call are the frame's two oranges (the bible's exception on a cobalt ground); the stacked Conduction lockup (the wordmark under the cell) is used only here and in the Connect intro.

workspace-demo's `cut.js` takes it in place of the closing (`"closing": "connect"` in the film's `movie.json`), rendered the way `movies/assets/render.sh` renders the house closing.
