/**
 * The Connect intro on its own: the opening of every film about Nextcloud and OpenProject, in three
 * concepts (Ruben's brief of 6 December 2026; design only, nothing is picked yet). The motion and its
 * sound cues live in ./concepts.js, so a film prepends one with addConnect(film, { at: 0, concept }).
 *
 * 1920 x 1080, 24 fps, 3 bars at 128 BPM (5.625 s, 135 frames), like the Conduction opening it stands next to.
 *   ?c=C1 | C2 | C3   the concept (C1 by default)
 *   ?handover         the version a film gets: from 5.25 s the marks leave and the field settles to the
 *                     handover ground (the contract at the top of _lib/scenes/opening.js)
 * Storyboards: boards/C1, boards/C2, boards/C3 (board.html?film=opening-connect&v=C1).
 */
import { Film, loadFonts } from '../_lib/stage.js'
import { C, FONTS } from '../_lib/brand.js'
import { loadBrandAssets } from '../_lib/assets.js'
import { addConnect, loadConnectAssets, CONNECT } from './concepts.js'

const q = new URLSearchParams(location.search)
const concept = ['C1', 'C2', 'C3'].includes(q.get('c')) ? q.get('c') : 'C1'
const handover = q.has('handover')
const film = new Film({
	mount: document.getElementById('film'),
	format: '16x9',
	fps: 24,
	duration: CONNECT.duration,
	bpm: 128,
	background: C.cobalt,
	safe: { top: 96, bottom: 150, left: 120, right: 120 },
})
await loadFonts(FONTS)
await loadBrandAssets(film.defs)
await loadConnectAssets(film.defs)
addConnect(film, { at: 0, concept, handover })

/** No bed: the intro's sound is the electricity itself (hum, crackle, arcs, clicks, power-on). */
film.music = { bars: CONNECT.bars, parts: {} }
film.board = { film: 'opening-connect', variant: concept, meta: { title: `Connect intro, concept ${concept}`, words: 1, handover } }
window.__connect = CONNECT
film.start()
