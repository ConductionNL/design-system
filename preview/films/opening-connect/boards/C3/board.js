/**
 * The Connect intro, concept C3: "the journey".
 *
 * The camera starts on the Nextcloud logo alone. A current leaves it to the right and the camera follows;
 * the cell the current reaches on the bar 2 downbeat turns orange with the Conduction avatar, and the
 * current runs on while the camera pulls out, until it reaches the OpenProject logo on beat 2.4 and all
 * three stand in the frame. On beat 3.3 a return pulse runs back along the wire from OpenProject to
 * Nextcloud through Conduction: the circuit works both ways. The name powers on under the cell on bar 3.
 *
 *   board.html?film=opening-connect&v=C3
 */
import { conceptMeta, at, T, G, s, span } from '../shared.js'

export const meta = conceptMeta('C3', 'C3: the journey (study, not chosen)',
	'A travelling camera: from the Nextcloud logo, along the current, through the Conduction cell, to the OpenProject logo, then a pull-out that holds all three and a return pulse that closes the circuit the other way. The name under the cell on bar 3.',
	'The current leaves on 1.2, the Conduction cell on 2.1, OpenProject on 2.4, the name on 3.1, the return pulse on 3.3, the exit from 5.25. The last frame is the plain field at zoom 0.93, not the contract\'s 1.275 (see concepts.js, cameraC3).')

export const boards = [
	{
		id: 'c3-1', title: 'Nextcloud, alone on the field', start: 0, end: T.wake, key: 0.2, bars: span(0, T.wake), words: 'Nextcloud',
		motion: 'Frame 1 is composed: the Nextcloud logo centred, white and whole (the workspace the viewer knows), on clean ground in the calm honeycomb. Camera at zoom 1, still. OpenProject is four cells to the right, out of the frame.',
		sound: 'Silence opening into the mains hum behind a closed filter. Nothing on frame 1.',
		draw: at('C3', 0.2),
	},
	{
		id: 'c3-2', title: 'The current leaves, the camera follows', start: T.wake, end: T.connect, key: 1.4, bars: span(T.wake, T.connect), words: '',
		motion: `On beat 1.2 (${s(T.wake)}) a current leaves the Nextcloud logo as a circle front, cells charging white and decaying in steps, arcs jumping the gaps. From beat 1.3 (${s(T.leave)}) the camera glides right behind the front's leading edge (a log-eased glide, landing on the downbeat), so the logo slides out on the left and the field runs under the camera.`,
		sound: 'A crackle along the front, panned ahead of centre as the camera chases it; a soft whoosh under the glide. The hum rises; the whine climbs.',
		draw: at('C3', 1.4),
	},
	{
		id: 'c3-3', title: 'The Conduction cell, on the downbeat', start: T.connect, end: G(2, 4), key: 2.3, bars: span(T.connect, G(2, 4)), words: '',
		motion: `On the bar 2 downbeat (${s(T.connect)}) the camera lands on the cell the current has just reached and it turns orange with the white Conduction avatar: the one orange. The camera recoils 1.4% and springs home, then pulls out from 1 to 0.9 over the next three beats while the current runs on to the right. The cells the current has passed on the middle row stay lit: the wire.`,
		sound: 'A big arc falling from 7 kHz and a low thud on G; the hum full and bright. The crackle keeps running right.',
		draw: at('C3', 2.3),
	},
	{
		id: 'c3-4', title: 'OpenProject powers on', start: G(2, 4), end: T.powerOn, key: 3.5, bars: span(G(2, 4), T.powerOn), words: 'Nextcloud, OpenProject',
		motion: `On beat 2.4 (${s(G(2, 4))}) the front reaches the OpenProject logo and it steps from pale to white with a small uniform spring. The pull-out has brought all three into the frame: Nextcloud left, the orange cell in the middle of the lit wire, OpenProject right. On beat 2.4 (${s(T.clear)}) the two cells under the orange cell flip out for the name.`,
		sound: 'A dry power-on with a click on the right; an arc. Sparks along the wire, a crackle each. Two dry heartbeats on 2.2 and 2.3; two soft clicks as the ground clears.',
		draw: at('C3', 3.5),
	},
	{
		id: 'c3-5', title: 'The name, then the return pulse', start: T.powerOn, end: G(3, 4), key: 4.7, bars: span(T.powerOn, G(3, 4)), words: 'Conduction',
		motion: `On the bar 3 downbeat (${s(T.powerOn)}) the Conduction wordmark powers on under the cell, whole and white, a label. On beat 3.3 (${s(G(3, 3))}) a return pulse runs back along the wire, one cell a frame, from OpenProject through the orange cell to Nextcloud: the circuit carries both ways.`,
		sound: 'A dry power-on with a crisp click for the name. The pulse: a crackle running right to left, one cell a frame, with a short whoosh panning right to left under it.',
		draw: at('C3', 4.7),
	},
	{
		id: 'c3-6', title: 'The hold', start: G(3, 4), end: T.exit, key: 5.1, bars: span(G(3, 4), T.exit), words: 'Nextcloud, OpenProject, Conduction',
		motion: `The three hold at zoom 0.9 until ${s(T.exit)}: Nextcloud, the wire with its orange heart and the name under it, OpenProject. Sparks keep leaking along the wire.`,
		sound: 'The hum settling clean; a small crackle per spark.',
		draw: at('C3', 5.1),
	},
	{
		id: 'c3-7', title: 'The handover: the camera drifts on', start: T.exit, end: T.end, key: 5.58, bars: span(T.exit, T.end), words: '(leaving)',
		motion: `From ${s(T.exit)} the logos and the name step down over four frames, the orange cell flips back, the ground returns under the logos and the name, done on frame 134, while the camera drifts a little to the right and pushes from 0.9 to 0.93. The last frame is the plain field, at zoom 0.93: C3 cannot reach the contract's 1.275 without a whip pan, so a drawn film after it would build in from this wider field; a recorded demo cuts to the browser and does not read the field.`,
		sound: 'Three soft dry clicks; the hum fades into the film.',
		draw: at('C3', 5.58),
	},
]
