/**
 * The Connect closing, storyboard A: the bridge, held, with the line and the url.
 *
 * Six key frames, drawn by the concept builder in closing mode (../../../opening-connect/concepts.js), so an
 * approved still is the frame the animation passes through. Bars 1 to 3 are the C1 intro; the closing's own
 * beats are the line on 3.3 and conduction.nl with the dry click on 4.1.
 *
 *   board.html?film=closing-connect&v=A   (board i sits at t = i + 0.5; 16:9, 1920 x 1080)
 */
import { el } from '../../../_lib/stage.js'
import { C } from '../../../_lib/brand.js'
import { buildConnect, loadConnectAssets, CONNECT, CLOSING_T } from '../../../opening-connect/concepts.js'

const { T, G } = CONNECT
const s = (t) => t.toFixed(2)
const SPB = 60 / CONNECT.bpm
const bb = (t) => { const b = Math.floor(t / SPB + 1e-6); return `${Math.floor(b / 4) + 1}.${(b % 4) + 1}` }
const span = (a, b) => `${bb(a)}-${bb(b - 1e-4)}`

const holder = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute;width:0;height:0;overflow:hidden' }, document.body)
await loadConnectAssets(el('defs', {}, holder))
const at = (key) => (ctx) => { const update = buildConnect(ctx.g, { defs: ctx.defs, concept: 'C1', closing: true }); return () => update(key) }

export const meta = {
	id: 'A',
	format: '16x9',
	fps: CONNECT.fps,
	bpm: CONNECT.bpm,
	bars: 4,
	duration: CLOSING_T.end,
	timing: `${CLOSING_T.end} s = 4 bars at ${CONNECT.bpm} BPM, ${CONNECT.fps} fps (180 frames, 45 per bar). The C1 intro's beats for three bars (the cell on 1.3, the circuit on 2.1, the name on 3.1), then the line on 3.3 and the url with the dry click on 4.1; the hold to the end.`,
	words: 7,
	title: 'Connect closing',
	logline: 'The film ends where it began: the two partner logos on the field, the Conduction cell between them sending the current out to both, the bridge lit and the name under the cell. Then one line under the bridge, Mail, Deck and OpenProject in one thread, and conduction.nl in orange on a dry click. No install board: nothing in the film is for sale.',
	layer: 'brand',
	references: [
		{ name: 'Connect intro, C1 (preview/films/opening-connect/)', url: 'preview/films/opening-connect/index.html?c=C1', borrow: 'The bridge, frame for frame, for the first three bars; the stacked Conduction lockup, allowed only here and in the intro.' },
		{ name: 'Install board (preview/films/closing-concepts/)', url: 'preview/films/closing-concepts/index.html', borrow: 'The dry click that ends every film, and conduction.nl as the bible\'s optional second line in orange.' },
	],
	background: C.cobalt,
	safe: { top: 96, bottom: 150, left: 120, right: 120 },
}

export const boards = [
	{
		id: 'k1', title: 'The field, the partners pale', start: 0, end: T.leave, key: 0.2, bars: span(0, T.leave), words: 'Nextcloud, OpenProject',
		motion: 'After the last caption of the film the cut lands on frame 1: the calm honeycomb, the Nextcloud logo pale at the left, the OpenProject logo pale at the right, each on clean ground. The bridge row sits 70 world units above the centre, leaving room under it. Camera at zoom 0.95, pushing in slowly.',
		sound: 'The hum opens behind a closed filter as the demo\'s last sound fades. Nothing on frame 1.',
		draw: at(0.2),
	},
	{
		id: 'k2', title: 'The cell, and the current out', start: T.leave, end: T.connect, key: 1.4, bars: span(T.leave, T.connect), words: '',
		motion: `On beat 1.3 (${s(T.leave)}) the centre cell turns orange with the Conduction avatar and the current leaves it as a circle, charging the cells it passes white and letting them decay in steps, arcs jumping the gaps.`,
		sound: 'A small dry arc and a thud for the cell; the crackle spreading out both ways; the hum rising.',
		draw: at(1.4),
	},
	{
		id: 'k3', title: 'The circuit closes', start: T.connect, end: T.powerOn, key: 2.3, bars: span(T.connect, T.powerOn), words: 'Nextcloud, OpenProject',
		motion: `On the bar 2 downbeat (${s(T.connect)}) both logos power on, white, as the current reaches them; the row between stays lit, sparks running along it, two heartbeats (${s(T.pulse[0])}, ${s(T.pulse[1])}). On beat 2.4 the two cells under the orange cell flip out for the name.`,
		sound: 'A big arc and a low thud on G; a dry power-on with a click left and right; two dry heartbeats; two soft clicks as the ground clears.',
		draw: at(2.3),
	},
	{
		id: 'k4', title: 'The name', start: T.powerOn, end: CLOSING_T.line, key: 4.2, bars: span(T.powerOn, CLOSING_T.line), words: 'Conduction',
		motion: `On the bar 3 downbeat (${s(T.powerOn)}) the Conduction wordmark powers on under the cell (the stacked lockup, allowed in the intro and this closing only); a spark jumps the avatar's gap for two frames. The camera settles at 1.1 and holds: nothing pushes on, because nothing follows.`,
		sound: 'A dry power-on with a crisp click. The hum settles (520, then 380 Hz).',
		draw: at(4.2),
	},
	{
		id: 'k5', title: 'The line', start: CLOSING_T.line, end: CLOSING_T.url, key: 5.2, bars: span(CLOSING_T.line, CLOSING_T.url), words: 'Mail, Deck and OpenProject in one thread',
		motion: `On beat 3.3 (${s(CLOSING_T.line)}) the line rises under the bridge, white, Figtree 700 at 52 px, centred: a step up from 12 px below over six frames. It says what the film showed, nothing about availability.`,
		sound: 'A soft dry click as it rises. The hum holds low.',
		draw: at(5.2),
	},
	{
		id: 'k6', title: 'conduction.nl, and the click', start: CLOSING_T.url, end: CLOSING_T.end, key: 6.6, bars: span(CLOSING_T.url, CLOSING_T.end), words: 'conduction.nl',
		motion: `On the bar 4 downbeat (${s(CLOSING_T.url)}) conduction.nl rises under the line in orange, Figtree 700 at 44 px (the cell and the call are the frame's two oranges, the bible's exception on a cobalt ground). The frame holds to ${s(CLOSING_T.end)}: the bridge, the name, the line, the url. The film ends on it.`,
		sound: 'The dry click that ends every film, on the downbeat; the hum fades to silence by the last frame. No bell, nothing tonal.',
		draw: at(6.6),
	},
]
