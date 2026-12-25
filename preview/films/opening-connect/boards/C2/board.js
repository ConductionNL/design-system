/**
 * The Connect intro, concept C2: "the meeting".
 *
 * The Nextcloud logo stands top left, the OpenProject logo bottom right, pale. A current leaves each of
 * them, a sixteenth apart, and the two fronts travel toward each other; where they meet, on the bar 2
 * downbeat, the cell turns over and its back is the Conduction avatar on orange: Conduction is where the
 * two meet. Both logos power on as the circuit closes. The canonical lockup (the avatar flush left of the
 * wordmark) powers on at the meeting point on bar 3.
 *
 *   board.html?film=opening-connect&v=C2
 */
import { conceptMeta, at, T, G, s, span } from '../shared.js'

export const meta = conceptMeta('C2', 'C2: the meeting (study, not chosen)',
	'Two partner logos on a diagonal, a current leaving each, and the cell where the two fronts meet turning over to the Conduction avatar as the circuit closes. The canonical lockup powers on at the meeting point: Conduction is where Nextcloud and OpenProject meet.',
	'The two currents leave on 1.2 and the "and" of 1.2, meet on 2.1, two heartbeats, the lockup on 3.1, the exit from 5.25.')

export const boards = [
	{
		id: 'c2-1', title: 'Two partners, apart', start: 0, end: T.wake, key: 0.2, bars: span(0, T.wake), words: 'Nextcloud, OpenProject',
		motion: 'Frame 1 is composed: the calm honeycomb, the Nextcloud logo pale at the top left (mark over name, stacked, on clean ground with its clear space), the OpenProject logo pale at the bottom right. The centre of the field is empty. Camera at zoom 0.95, pushing in slowly.',
		sound: 'Silence opening into the mains hum behind a closed filter. Nothing on frame 1.',
		draw: at('C2', 0.2),
	},
	{
		id: 'c2-2', title: 'A current leaves each logo', start: T.wake, end: 1.4, key: 1.3, bars: span(T.wake, 1.4), words: '',
		motion: `On beat 1.2 (${s(T.wake)}) a current leaves the Nextcloud logo as a circle front, and a sixteenth later (${s(T.wake + G(1, 1, 1))}) one leaves OpenProject: cells charging white on a whole frame and decaying in steps, arcs jumping the gaps, each cell dipping and springing as it charges. The two fronts run toward each other across the field.`,
		sound: 'Two crackles, one starting hard left and high, one hard right and low, each panned along its front, growing denser as they close. The hum rises; the whine climbs.',
		draw: at('C2', 1.0),
	},
	{
		id: 'c2-3', title: 'The fronts close in', start: 1.4, end: T.connect, key: 1.7, bars: span(1.4, T.connect), words: '',
		motion: 'The two circles close on the centre cell from opposite sides. Cells both fronts pass are charged twice, so the band where they overlap is the brightest on the field. The centre cell squashes as the arcs reach it from both sides.',
		sound: 'The crackle at its densest, now centred; the whine peaks.',
		draw: at('C2', 1.7),
	},
	{
		id: 'c2-4', title: 'The meeting: the cell turns over to Conduction', start: T.connect, end: T.clear, key: 2.3, bars: span(T.connect, T.clear), words: 'Nextcloud, OpenProject',
		motion: `On the bar 2 downbeat (${s(T.connect)}) the two fronts meet in the centre cell. It turns over, a width going to nothing and back over eight frames (never a rotation), its face whitening as it turns, and its back is the Conduction avatar on orange: the one orange. At the same frame both logos step to white with a small uniform spring. Sparks leak from the orange cell into its six neighbours every few frames, three at once on each heartbeat (${s(T.pulse[0])}, ${s(T.pulse[1])}). The camera drifts from 1.04 to 1.08.`,
		sound: 'A big arc falling from 7 kHz and a low thud on G as the fronts meet; a dry click as the tile goes edge-on; a dry power-on with a click for each logo, panned to its corner. The hum full and bright, then settling. Two dry heartbeats; a crackle per spark.',
		draw: at('C2', 2.3),
	},
	{
		id: 'c2-5', title: 'The ground right of the cell clears', start: T.clear, end: T.powerOn, key: 3.3, bars: span(T.clear, T.powerOn), words: '',
		motion: `On beat 2.4 (${s(T.clear)}) the three cells right of the orange cell, where the wordmark will stand, flip out a frame apart, three frames each. The logos hold white in their corners.`,
		sound: 'Soft dry clicks as the cells go edge-on. The hum holds.',
		draw: at('C2', 3.3),
	},
	{
		id: 'c2-6', title: 'The lockup powers on and holds', start: T.powerOn, end: T.exit, key: 4.6, bars: span(T.powerOn, T.exit), words: 'Conduction',
		motion: `On the bar 3 downbeat (${s(T.powerOn)}) the Conduction wordmark powers on flush right of the avatar: the canonical lockup, at the meeting point, with the partner logos in the two far corners. A spark jumps the avatar's gap for two frames. The three hold for 1.5 s while the camera pushes from 1.08 toward 1.275.`,
		sound: 'A dry power-on with a crisp click; no bell. The hum settles clean.',
		draw: at('C2', 4.6),
	},
	{
		id: 'c2-7', title: 'The handover', start: T.exit, end: T.end, key: 5.58, bars: span(T.exit, T.end), words: 'Nextcloud, OpenProject, Conduction (leaving)',
		motion: `From ${s(T.exit)} the logos and the wordmark step down over four frames; the orange cell flips back to a plain cell; the cells under the logos and the name flip back in, done on frame 134. The camera glides 60 world units right onto the contract's lattice. The last frame is the handover ground.`,
		sound: 'Three soft dry clicks; the hum fades into the film.',
		draw: at('C2', 5.58),
	},
]
