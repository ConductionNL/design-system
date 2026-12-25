/**
 * The Connect intro, concept C1: "the bridge". Chosen by Ruben on 7 December 2026 as the intro of every film
 * about Nextcloud and OpenProject; C2 and C3 stay in the study.
 *
 * The Nextcloud logo stands left and the OpenProject logo right, pale, on the calm field. The cell between
 * them turns orange with the Conduction avatar and sends the current out both ways; it reaches both logos
 * on the bar 2 downbeat and they power on, white. The row of cells between the logos stays lit: the live
 * wire, with sparks running along it. The name powers on under the cell on bar 3, as a label, and holds;
 * then everything leaves and the plain field is handed over.
 *
 *   board.html?film=opening-connect&v=C1
 */
import { conceptMeta, at, T, G, s, span } from '../shared.js'

export const meta = conceptMeta('C1', 'C1: the bridge (chosen, 7 December 2026)',
	'Two partner logos on the honeycomb, and between them one cell that is Conduction: it turns orange, the current runs out from it to both logos at once, and they power on together as the circuit closes. The cells between stay lit as the wire. The name arrives under the cell on bar 3.',
	'The Conduction cell on 1.3, the circuit closed on 2.1, two heartbeats, the name on 3.1, the exit from 5.25.')

export const boards = [
	{
		id: 'c1-1', title: 'Two partners on the field', start: 0, end: T.wake, key: 0.2, bars: span(0, T.wake), words: 'Nextcloud, OpenProject',
		motion: 'Frame 1 is composed, no fade in: the house honeycomb in cobalt-600 on the cobalt ground, receding toward the edges cell by cell, a fifth of the cells breathing a tone lighter. Left, the Nextcloud logo (the official white logo, mark over name, stacked as Nextcloud publishes it); right, the OpenProject logo with its wordmark. Both pale (opacity 0.5), each on clean ground: the cells under a logo and its clear space are not there. The camera at zoom 0.95, already pushing in slowly.',
		sound: 'Silence opening into the mains hum (49 Hz and harmonics) behind a closed filter. Nothing on frame 1.',
		draw: at('C1', 0.2),
	},
	{
		id: 'c1-2', title: 'The Conduction cell powers on', start: T.leave, end: 1.2, key: 1.0, bars: span(T.leave, 1.2), words: '',
		motion: `On beat 1.3 (${s(T.leave)}) the centre cell gathers for three frames, squashing to 0.95, then turns orange with the white Conduction avatar (its hex ring exactly one cell): the one orange. It springs from 0.84 to about 1.1 and settles. Nothing else moves yet.`,
		sound: 'A small dry arc (5.2 to 0.9 kHz) and a short, dry thud. The hum starts to rise (filter 260 Hz); the capacitor whine begins.',
		draw: at('C1', 1.0),
	},
	{
		id: 'c1-3', title: 'The current runs out both ways', start: 1.2, end: T.connect, key: 1.5, bars: span(1.2, T.connect), words: '',
		motion: 'The current leaves the orange cell as a circle (the fronts are circles, never hex rings): every cell it passes charges on a whole frame, white for one frame, then cobalt-100, 200, 300, 400 down to the ghost over nine frames, each cell dipping to 0.9 and springing back, a white arc jumping the gap into it. The front is timed to reach both logos on the downbeat.',
		sound: 'A crackle along the front, every charged cell a few impulses panned where it is on screen, spreading out from the centre to both sides. The hum rises (filter 260 to 760 Hz), the whine climbs under it.',
		draw: at('C1', 1.5),
	},
	{
		id: 'c1-4', title: 'The circuit closes: both logos power on', start: T.connect, end: T.clear, key: 2.3, bars: span(T.connect, T.clear), words: 'Nextcloud, OpenProject',
		motion: `On the bar 2 downbeat (${s(T.connect)}) the front reaches both logos at once and they step from pale to white with a small uniform spring (0.97 to 1), never a flip or a width change: logos are not distorted. The cells of the middle row between the logos settle a tone lighter than the ghost instead of decaying: the live wire. Sparks jump along it every few frames, three at once on each heartbeat (${s(T.pulse[0])}, ${s(T.pulse[1])}), when the wire cells swell 3%. The camera drifts from 1.06 to 1.1.`,
		sound: 'On the downbeat the whine stops dead: a big arc falling from 7 kHz, a low thud on G, and a dry power-on with a click for each logo, panned left and right. The hum jumps to full and bright (2.2 kHz) and settles. Two short dry heartbeat thuds; a small crackle per spark.',
		draw: at('C1', 2.3),
	},
	{
		id: 'c1-5', title: 'The ground under the name clears', start: T.clear, end: T.powerOn, key: 3.3, bars: span(T.clear, T.powerOn), words: '',
		motion: `On beat 2.4 (${s(T.clear)}) the two cells under the orange cell, where the name will stand, flip out one after the other: a width going to nothing over three frames, never a rotation. The wire keeps sparking; the logos hold white.`,
		sound: 'Two soft dry clicks as the cells go edge-on. The hum holds (filter 1.1 to 1.5 kHz).',
		draw: at('C1', 3.3),
	},
	{
		id: 'c1-6', title: 'The name powers on and holds', start: T.powerOn, end: T.exit, key: 4.6, bars: span(T.powerOn, T.exit), words: 'Conduction',
		motion: `On the bar 3 downbeat (${s(T.powerOn)}) the Conduction wordmark powers on under the cell, whole and white, at 0.62 of the lockup's wordmark height: a label under the connector, smaller than either partner logo. For two frames a spark jumps the gap in the avatar's C. The three hold for 1.5 s (to ${s(T.exit)}): Nextcloud, the wire with its orange heart, OpenProject, and the name under the heart; the camera pushes from 1.1 toward 1.275.`,
		sound: 'A dry power-on: a switch transient and a short flat thump (64 to 48 Hz) with a crisp dry click on top. No ping, no bell. The hum settles clean (filter 520 then 380 Hz).',
		draw: at('C1', 4.6),
	},
	{
		id: 'c1-7', title: 'The handover: the field is left plain', start: T.exit, end: T.end, key: 5.58, bars: span(T.exit, T.end), words: 'Nextcloud, OpenProject, Conduction (leaving)',
		motion: `From ${s(T.exit)} (frame 126) the logos and the name step down over four frames (opacity only); the orange cell turns back to a plain ghost cell, a flip over five frames; then the cells under the logos and the name flip back in, done on frame 134. The wire cells decay to the ghost. The camera glides 60 world units right so a cell lands where the contract puts it, still pushing to 1.275. The last frame is the handover ground: cobalt, the house honeycomb at house zoom 0.85, nothing lit.`,
		sound: 'Three soft dry clicks as the cell turns and the ground returns; the hum fades on into the film. Nothing tonal.',
		draw: at('C1', 5.58),
	},
]
