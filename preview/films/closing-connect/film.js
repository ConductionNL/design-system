/**
 * The Connect closing: the piece that ends every film about Nextcloud and OpenProject, answering the
 * Connect intro (Ruben, 7 December 2026: C1 the bridge is the intro; the closing is its hold with one
 * line under it). In place of "Built on Nextcloud" and the install board: the film has no Conduction app
 * for a lead cell, and nothing in it is for sale or available.
 *
 * 1920 x 1080, 24 fps, 4 bars at 128 BPM (7.5 s, 180 frames). Bars 1 to 3 are C1 exactly (the cell on 1.3,
 * the circuit on 2.1, the name on 3.1); on beat 3.3 the line rises under the bridge, on the bar 4 downbeat
 * conduction.nl in orange with the dry click that ends the film; the hum fades to silence by the end. The
 * bridge is held 70 world units higher than in the intro so the words sit inside the safe box. Nothing
 * leaves: the last frame is the hold. The motion lives in ../opening-connect/concepts.js (closing: true).
 *
 * Storyboard: boards/A/board.js (board.html?film=closing-connect&v=A).
 */
import { Film, loadFonts } from '../_lib/stage.js'
import { C, FONTS } from '../_lib/brand.js'
import { loadBrandAssets } from '../_lib/assets.js'
import { addConnect, loadConnectAssets, CONNECT, CLOSING_T } from '../opening-connect/concepts.js'

const film = new Film({
	mount: document.getElementById('film'),
	format: '16x9',
	fps: 24,
	duration: CLOSING_T.end,
	bpm: 128,
	background: C.cobalt,
	safe: { top: 96, bottom: 150, left: 120, right: 120 },
})
await loadFonts(FONTS)
await loadBrandAssets(film.defs)
await loadConnectAssets(film.defs)
/** ?nl: the Dutch line (CLOSING_LINE in concepts.js); English by default. */
const lang = new URLSearchParams(location.search).has('nl') ? 'nl' : 'en'
addConnect(film, { at: 0, concept: 'C1', closing: true, lang })

/** No bed: the closing's sound is the electricity of the intro, settling. */
film.music = { bars: 4, parts: {} }
film.board = { film: 'closing-connect', variant: 'A', meta: { title: 'Connect closing', words: 7 } }
window.__connect = CONNECT
film.start()
