/**
 * The Connect intro: three concepts for the opening of every film about Nextcloud and OpenProject
 * (Ruben's brief of 6 December 2026, design only). Each concept shows the Nextcloud logo and the
 * OpenProject logo, each with its wordmark, and Conduction connecting the two with the current, the
 * motif born in the Conduction opening (_lib/scenes/opening.js). Conduction is the connector, one cell
 * in the honeycomb that the current runs through, never a third logo in the row.
 *
 * Shared grammar (the opening's): three bars at 128 BPM, 5.625 s, 135 frames at 24 fps; unvoiced; a
 * gentle first second; stepped states on whole frames, springs continuous; a pointy-top hex is never
 * rotated, a flip is a width going to nothing and back; the fronts are circles; one orange (the
 * Conduction cell); a dry click to end, no bell; and the handover contract: the last frame is the plain
 * field at house zoom 0.85 (HANDOVER in opening.js), so the film's first frame builds in without a cut.
 *
 * Logos are never redrawn, recoloured, distorted or cut into hexes. They arrive and leave by opacity
 * steps and a uniform spring only; the cells behind each logo and its clear space are absent while
 * it stands (the round-28d clean ground) and flip back in on the handover.
 *   Nextcloud: brand/assets/nextcloud/Nextcloud_03-white-logo.svg, the official white logo with the
 *   wordmark from nextcloud.com/press. Its blue background square is left out (the brand page: the white
 *   logo is for blue grounds); the paths are the file's own. Clear space half the mark's height on all
 *   sides (brand page); the mark stays with the name and the arrangement stays stacked, as published.
 *   OpenProject: screens-src/openproject/logos/logo-wit.svg, the white logo with the wordmark.
 *
 *   C1 "the bridge":  the two logos stand left and right on the field; the Conduction cell between them
 *                     turns orange and the current runs out from it both ways; it reaches both logos on
 *                     the bar 2 downbeat and they power on; the row of cells between them stays lit as
 *                     the live wire; the name powers on under the cell on bar 3.
 *   C2 "the meeting": the logos stand apart on a diagonal; a current leaves each, the two fronts meet
 *                     in the middle on the bar 2 downbeat, and the cell where they meet turns orange and
 *                     turns over to the Conduction avatar; the canonical lockup powers on there on bar 3.
 *   C3 "the journey": the camera starts on the Nextcloud logo; a current leaves it, the camera follows,
 *                     the cell it reaches on the bar 2 downbeat turns orange (Conduction), the current
 *                     runs on to OpenProject while the camera pulls out to hold all three; a return
 *                     pulse closes the circuit the other way; the camera drifts on into the film.
 *
 *   buildConnect(g, { defs, concept: 'C1' | 'C2' | 'C3', handover })   returns update(t), t local
 *   connectCues(concept, { handover })                                 the sound, as film cues
 *   loadConnectAssets(defs)                                            the two partner logos as symbols
 *   CONNECT                                                            the grid, the beats, the layout
 */
import { el, set, nextId, loadSymbols } from '../_lib/stage.js'
import { ease, spring, inv, clamp, lerp, bezier, mix, hexPath, axialToPixel, rand, SQRT3 } from '../_lib/core.js'
import { C, BRAND_BASE } from '../_lib/brand.js'
import { MARK_BOX } from '../_lib/assets.js'
import { OPENING, G } from '../_lib/scenes/opening.js'

/* ------------------------------------------------------------ the grid */

export const BPM = 128
export const FPS = 24
const SPB = 60 / BPM
const S16 = SPB / 4
const F = (n) => n / FPS
export const BARS = 3
export const DURATION = G(BARS + 1) // 5.625 s, 135 frames
const fi = (t) => Math.round(t * FPS + 1e-6)

/** The beats, in local seconds. The downbeats carry the big moments; the name lands on bar 3 as in the opening. */
export const T = {
	wake: G(1, 2), // 0.47: the first second is gentle; the first thing moves here
	leave: G(1, 3), // 0.94: the current leaves
	connect: G(2), // 1.875: the circuit closes
	pulse: [G(2, 2), G(2, 3)], // the live circuit beats twice
	clear: G(2, 4), // 2.81: the ground under the name clears
	powerOn: G(3), // 3.75: the name powers on
	exit: G(3) + 1.5, // 5.25 (frame 126): the handover starts
	end: G(4), // 5.625
}

/* ------------------------------------------------------------ the world */

const R = 100
const GAP = (16 / 150) * R
const ROUND = (10 / 150) * R
const PITCH = SQRT3 * R + GAP // 183.9: centre to centre of two neighbours
const ROW = 1.5 * (R + GAP / SQRT3) // 159.2: row to row
const cellXY = (q, r) => axialToPixel(q, r, R, GAP)
const NEIGHBOURS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]]
const { LOCK_CX, AW, AH, WM } = OPENING.lockup
const Z_END = OPENING.handover.zoom // 1.275: the handover's zoom
/**
 * The camera's x at the end: the contract puts a cell where the avatar was at screen (648.5, 540); the
 * lattice repeats every PITCH, so the cell left of the heart lands there when the camera stands at
 * LOCK_CX - PITCH (60 world units right of the heart). The intro frames the heart centred and glides
 * those 60 units during the exit, under the fade.
 */
const X_END = LOCK_CX - PITCH
const exitX = (t) => lerp(0, X_END, ease.inOutCubic(inv(T.exit, T.end, t)))

/** The partner logos, in world units. The boxes are the files' viewBoxes; a logo is placed by its centre. */
const NC_BOX = MARK_BOX['nextcloud-logo-stacked'] || [150, 150]
const OP_BOX = [175.629, 34.668]
/** In the Nextcloud file the mark spans y 35 to 90 of 150: the clear space is half of that on all sides. */
const NC_MARK_H = 55 / 150

/** Where everything stands, per concept, in world units (the camera gives the screen size). */
export const LAYOUT = {
	C1: {
		nc: { x: -3 * PITCH, y: 0, h: 270 }, // the stacked logo, 270 world units tall
		op: { x: 3 * PITCH, y: 0, w: 330 }, // the horizontal logo, 330 world units wide
		heart: [0, 0],
		name: 'below', // the wordmark centred under the Conduction cell
		bridge: (c) => c.r === 0 && Math.abs(c.q) <= 2, // the row between the logos stays lit
		camera: (t) => ({ x: exitX(t), y: 0, z: zoomOf(t, 0.95, 1.06, 1.1, Z_END) }),
	},
	C2: {
		nc: { x: -2.5 * PITCH, y: -1.5 * ROW, h: 270 },
		op: { x: 2.5 * PITCH, y: 1.5 * ROW, w: 330 },
		heart: [0, 0],
		name: 'right', // the canonical lockup: the avatar flush left of the wordmark
		bridge: () => false,
		camera: (t) => ({ x: exitX(t), y: 0, z: zoomOf(t, 0.95, 1.04, 1.08, Z_END) }),
	},
	C3: {
		nc: { x: -4 * PITCH, y: 0, h: 270 },
		op: { x: 4 * PITCH, y: 0, w: 330 },
		heart: [0, 0],
		name: 'below',
		bridge: (c) => c.r === 0 && Math.abs(c.q) <= 3,
		camera: cameraC3,
	},
}

/**
 * The Connect closing (preview/films/closing-connect/): C1's bridge, held, with the bridge 70 world units
 * higher so the line and the url fit under the name inside the safe box; the camera holds at 1.1 after the
 * name (no push, nothing leaves: the film ends on this frame).
 */
const CLOSING_LAYOUT = { ...LAYOUT.C1, camera: (t) => ({ x: 0, y: 70, z: zoomOf(t, 0.95, 1.06, 1.1, 1.1) }) }
export const CLOSING_T = { line: G(3, 3), url: G(4), end: G(5) } // 4.69: the line; 5.625: the url, on the bar, with the dry click; 7.5: the end
/** Zoom over the three bars: a push that arrives with the current, a drift while the circuit is live, and the opening's own slow push into the handover. */
function zoomOf(t, z0, z1, z2, z3) {
	if (t < T.connect) return lerp(z0, z1, Math.pow(clamp(t / T.connect), 2.1))
	if (t < T.powerOn) return lerp(z1, z2, inv(T.connect, T.powerOn, t))
	return lerp(z2, z3, inv(T.powerOn, T.end, t))
}
const GLIDE = bezier(0.42, 0, 0.1, 1)
/**
 * C3's travelling camera: on the Nextcloud logo at zoom 1 (frame 1), gliding right behind the current to
 * the Conduction cell for the bar 2 downbeat, then pulling out to 0.9 as the current runs on, so all three
 * stand in the frame from 2.4 to the end of the hold. In the exit it drifts on to the right and pushes a
 * touch, but it cannot reach the contract's zoom 1.275 from 0.9 in nine frames without a whip pan: C3 ends
 * on the plain field at zoom 0.93, the one clause of the handover contract it does not keep (the cut to a
 * recorded demo does not read the field; a drawn film after it would build in from a wider field).
 */
function cameraC3(t) {
	const L = LAYOUT.C3
	if (t < T.leave) return { x: L.nc.x, y: 0, z: 1 }
	if (t < T.connect) { const p = GLIDE(inv(T.leave, T.connect, t)); return { x: lerp(L.nc.x, 0, p), y: 0, z: 1 } }
	if (t < G(2, 4)) { const p = GLIDE(inv(T.connect, G(2, 4), t)); return { x: 0, y: 0, z: Math.exp(lerp(Math.log(1), Math.log(0.9), p)) } }
	if (t < T.exit) return { x: 0, y: 0, z: 0.9 }
	const p = ease.inOutCubic(inv(T.exit, T.end, t))
	return { x: lerp(0, 0.6 * PITCH, p), y: 0, z: lerp(0.9, 0.93, p) }
}

/* ------------------------------------------------------------ helpers */

const ss = (a, b, x) => { const p = inv(a, b, x); return p * p * (3 - 2 * p) }
const hash = (q, r, k = 0) => { const g = rand((((q + 97) * 263 + (r + 97)) * 7919 + k * 104729) >>> 0); g(); return g() }
const scaleAbout = (sx, sy, cx, cy) => {
	sx = Math.max(sx, 0.001)
	sy = Math.max(sy, 0.001)
	return `matrix(${sx.toFixed(4)} 0 0 ${sy.toFixed(4)} ${(cx * (1 - sx)).toFixed(2)} ${(cy * (1 - sy)).toFixed(2)})`
}
const GHOST = C.cobalt600
const C450 = mix(C.cobalt400, C.cobalt600, 0.5)
const C500 = mix(C.cobalt400, C.cobalt600, 0.75)
/** The tail of a charge, frame by frame from its arrival (the opening's inward front): a white edge decaying in steps to the ghost. */
const TAIL = [C.white, C.cobalt100, C.cobalt200, C.cobalt300, C.cobalt400, C.cobalt400, C450, C450, C500]
const tailColour = (f) => (f < 0 || f >= TAIL.length ? null : TAIL[f])
const tailLevel = (f) => (f < 0 || f >= TAIL.length ? 0 : 1 - f / TAIL.length)

/** A spark jumping the gap from a toward b: a jagged line with a fresh seeded jitter every frame, now and then a branch. */
function arcPath(a, b, from, to, frame, seed, amp = 9) {
	const g = rand((frame * 7919 + seed * 104729) >>> 0)
	const dx = b.x - a.x, dy = b.y - a.y
	const len = Math.hypot(dx, dy)
	const nx = -dy / len, ny = dx / len
	const n = 5
	let d = ''
	const pts = []
	for (let i = 0; i <= n; i++) {
		const f = from + ((to - from) * i) / n
		const j = i === 0 || i === n ? 0 : (g() - 0.5) * 2 * amp
		const px = a.x + dx * f + nx * j, py = a.y + dy * f + ny * j
		pts.push([px, py])
		d += (i ? 'L' : 'M') + px.toFixed(1) + ' ' + py.toFixed(1)
	}
	if (g() < 0.35) {
		const [bx, by] = pts[2 + Math.floor(g() * 2)]
		const side = g() < 0.5 ? -1 : 1
		const bl = 16 + g() * 16
		d += `M${bx.toFixed(1)} ${by.toFixed(1)}L${(bx + (dx / len) * bl * 0.6 + nx * side * bl).toFixed(1)} ${(by + (dy / len) * bl * 0.6 + ny * side * bl).toFixed(1)}`
	}
	return d
}

/* ------------------------------------------------------------ the layout, measured */

/** The boxes each logo and the name occupy, with the clear space the brand asks for, in world units. */
function boxes(L) {
	const ncW = L.nc.h * (NC_BOX[0] / NC_BOX[1])
	const ncClear = (L.nc.h * NC_MARK_H) / 2
	const opH = L.op.w * (OP_BOX[1] / OP_BOX[0])
	const opClear = opH * 0.5
	const nc = { x: L.nc.x - ncW / 2, y: L.nc.y - L.nc.h / 2, w: ncW, h: L.nc.h, clear: ncClear }
	const op = { x: L.op.x - L.op.w / 2, y: L.op.y - opH / 2, w: L.op.w, h: opH, clear: opClear }
	let name
	if (L.name === 'right') name = { x: WM.x, y: WM.y, w: WM.w, h: WM.h }
	else {
		// Under the cell the name is a label, not a third logo: 0.62 of the lockup's wordmark height, the lockup's gap below the hex.
		const h = WM.h * 0.62, w = (WM.w * h) / WM.h
		name = { x: -w / 2, y: AH / 2 + 0.295 * AH, w, h }
	}
	return { nc, op, name }
}
const inflate = (b, k) => ({ x: b.x - k, y: b.y - k, w: b.w + 2 * k, h: b.h + 2 * k })
const hexMeets = (c, b) => c.x + R * 0.87 > b.x && c.x - R * 0.87 < b.x + b.w && c.y + R > b.y && c.y - R < b.y + b.h

/* ------------------------------------------------------------ the fronts */

/**
 * Each concept's currents: circle fronts from a source, at a speed that lands them on the beat.
 * A cell charges when the nearest front passes it; a cell may be passed by more than one front.
 */
function fronts(concept, L) {
	const d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
	const ncP = [L.nc.x, L.nc.y], opP = [L.op.x, L.op.y]
	if (concept === 'C1') {
		// From the Conduction cell to both logos at once: a circle, the far logo's edge on the downbeat.
		const reach = Math.max(d(L.heart, ncP), d(L.heart, opP)) - 120
		return [{ from: L.heart, t0: T.leave, v: reach / (T.connect - T.leave), until: T.connect + 0.4 }]
	}
	if (concept === 'C2') {
		// Two fronts, one from each logo, meeting at the Conduction cell on the downbeat.
		const reach = d(ncP, L.heart)
		const v = reach / (T.connect - T.wake)
		return [{ from: ncP, t0: T.wake, v, until: T.connect + 0.2 }, { from: opP, t0: T.wake + S16, v: reach / (T.connect - T.wake - S16), until: T.connect + 0.2 }]
	}
	// C3: one front from Nextcloud, through the Conduction cell on the downbeat, on to OpenProject on beat 2.4.
	const v = d(ncP, L.heart) / (T.connect - T.wake)
	return [{ from: ncP, t0: T.wake, v, until: T.wake + (d(ncP, opP) - 120) / v + 0.3 }]
}

/* ------------------------------------------------------------ the cells */

function buildCells(concept, L) {
	const B = boxes(L)
	const clearNC = inflate(B.nc, B.nc.clear), clearOP = inflate(B.op, B.op.clear), clearName = inflate(B.name, 0)
	const F0 = fronts(concept, L)
	const cells = []
	const byKey = {}
	for (let r = -7; r <= 7; r++) {
		for (let q = -22; q <= 22; q++) {
			const [x, y] = cellXY(q, r)
			const k = `${q},${r}`
			const heart = q === L.heart[0] && r === L.heart[1]
			// Arrival times of every front at this cell, with a small seeded jitter away from the sources.
			const arrivals = F0.map((f) => {
				const dist = Math.hypot(x - f.from[0], y - f.from[1])
				const t = f.t0 + dist / f.v + (hash(q, r, 1) - 0.5) * 0.06 * ss(150, 600, dist)
				return t <= f.until ? t : Infinity
			}).filter((t) => t < Infinity).sort((a, b) => a - b)
			const cell = {
				k, q, r, x, y, heart,
				arrivals,
				logo: hexMeets({ x, y }, clearNC) ? 'nc' : hexMeets({ x, y }, clearOP) ? 'op' : null,
				underName: !heart && hexMeets({ x, y }, clearName),
				bridge: !heart && L.bridge({ q, r }),
				arcIn: hash(q, r, 3) < 0.42,
				breath: hash(q, r, 5) < 0.2 ? { p: 11 + hash(q, r, 6) * 7, ph: hash(q, r, 7) * Math.PI * 2 } : null,
			}
			cells.push(cell)
			byKey[k] = cell
		}
	}
	// The cell each charge jumps from: the neighbour that charged first.
	for (const c of cells) {
		let src = null
		const t = c.arrivals[0] ?? Infinity
		for (const [dq, dr] of NEIGHBOURS) {
			const n = byKey[`${c.q + dq},${c.r + dr}`]
			if (!n || n.logo) continue
			const nt = n.arrivals[0] ?? Infinity
			if (nt < t && (!src || nt < (src.arrivals[0] ?? Infinity))) src = n
		}
		c.src = src
	}
	return { cells, byKey, boxes: B, fronts: F0, leaks: buildLeaks(cells, byKey, concept) }
}

/**
 * While the circuit is live, sparks run along the lit wire: from a bridge cell to the next every few
 * frames, three at once on each heartbeat; in C3 a return pulse runs back from OpenProject to Nextcloud
 * on beat 3.3, one cell a frame.
 */
function buildLeaks(cells, byKey, concept) {
	const out = []
	const wire = cells.filter((c) => c.bridge || c.heart).sort((a, b) => a.x - b.x)
	const pairs = []
	for (let i = 0; i + 1 < wire.length; i++) pairs.push([wire[i], wire[i + 1]])
	if (concept === 'C2') {
		// No wire: the sparks leak from the Conduction cell into its ring.
		const h = cells.find((c) => c.heart)
		for (const [dq, dr] of NEIGHBOURS) { const n = byKey[`${h.q + dq},${h.r + dr}`]; if (n && !n.logo) pairs.push([h, n]) }
	}
	if (!pairs.length) return out
	const g = rand(4242)
	const pick = () => pairs[Math.floor(g() * pairs.length)]
	const beats = T.pulse.map(fi)
	for (let f = fi(T.connect) + 5; f < fi(T.exit) - 3;) {
		const [a, b] = pick()
		out.push({ f, a, b })
		f += 3 + Math.floor(g() * 4)
	}
	for (const b of beats) for (let i = 0; i < 3; i++) { const [a, n] = pick(); out.push({ f: b, a, b: n }) }
	if (concept === 'C3') {
		const f0 = fi(G(3, 3))
		for (let i = wire.length - 1; i > 0; i--) out.push({ f: f0 + (wire.length - 1 - i), a: wire[i], b: wire[i - 1], pulse: true })
	}
	return out
}

/* ------------------------------------------------------------ the assets */

/**
 * The two partner logos as symbols. The Nextcloud file is the official white logo on its blue square;
 * the square is left out (the white logo is the one for blue grounds) and the paths are kept as they are.
 */
export async function loadConnectAssets(defs) {
	const base = BRAND_BASE.replace(/\/$/, '')
	await loadSymbols(defs, { 'openproject-logo-white': new URL('../../../screens-src/openproject/logos/logo-wit.svg', import.meta.url).href })
	const res = await fetch(`${base}/nextcloud/Nextcloud_03-white-logo.svg`)
	if (!res.ok) throw new Error(`Nextcloud logo: ${res.status}`)
	const doc = new DOMParser().parseFromString(await res.text(), 'image/svg+xml')
	const sym = el('symbol', { id: 'nextcloud-logo-stacked', viewBox: doc.documentElement.getAttribute('viewBox') }, defs)
	for (const p of doc.querySelectorAll('path')) sym.appendChild(el('path', { d: p.getAttribute('d'), fill: 'currentColor' }))
	MARK_BOX['nextcloud-logo-stacked'] = [150, 150]
}

/* ------------------------------------------------------------ the scene */

/** The closing's one line under the bridge, per language (`lang`; the closing page passes 'nl' for ?nl). */
export const CLOSING_LINE = {
	en: 'Mail, Deck and OpenProject in one thread',
	nl: 'Mail, Deck en OpenProject in één draad',
}

export function buildConnect(g, { defs, concept = 'C1', handover = true, closing = false, lang = 'en' } = {}) {
	const L = closing ? CLOSING_LAYOUT : LAYOUT[concept]
	const { cells, boxes: B, leaks } = buildCells(concept, L)
	const world = el('g', { 'data-layer': 'connect-world' }, g)
	const fieldLayer = el('g', {}, world)
	const arcLayer = el('g', { fill: 'none', stroke: C.white, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, world)
	const topLayer = el('g', {}, world)

	for (const c of cells) {
		c.g = el('g', {}, fieldLayer)
		c.hex = el('path', { d: hexPath(c.x, c.y, R, ROUND), fill: GHOST }, c.g)
		if (c.heart) c.mark = el('use', { href: '#avatar-conduction', x: c.x - AW / 2, y: c.y - AH / 2, width: AW, height: AH, color: C.white, display: 'none' }, c.g)
	}
	const nc = el('use', { href: '#nextcloud-logo-stacked', x: B.nc.x, y: B.nc.y, width: B.nc.w, height: B.nc.h, color: C.white }, topLayer)
	const op = el('use', { href: '#openproject-logo-white', x: B.op.x, y: B.op.y, width: B.op.w, height: B.op.h, color: C.white }, topLayer)
	const name = el('use', { href: '#wordmark-conduction-white', x: B.name.x, y: B.name.y, width: B.name.w, height: B.name.h, display: 'none' }, topLayer)
	const spark = el('path', { fill: 'none', stroke: C.white, 'stroke-width': 3, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', display: 'none' }, topLayer)
	const arcPool = Array.from({ length: 160 }, () => el('path', { display: 'none' }, arcLayer))
	const heart = cells.find((c) => c.heart)
	// The closing's words, in screen space under the bridge: the line in white, the url in orange (the CTA and the
	// cell may both be orange on the cobalt ground).
	const words = closing ? el('g', { 'font-family': 'Figtree, system-ui, sans-serif', 'font-weight': 700, 'text-anchor': 'middle' }, g) : null
	const line = closing ? el('text', { x: 960, y: 806, 'font-size': 52, fill: C.white, display: 'none' }, words) : null
	const url = closing ? el('text', { x: 960, y: 884, 'font-size': 44, fill: C.orange, display: 'none' }, words) : null
	if (closing) { line.textContent = CLOSING_LINE[lang] || CLOSING_LINE.en; url.textContent = 'conduction.nl' }
	const logoOn = { nc: concept === 'C3' ? 0 : T.connect, op: concept === 'C3' ? G(2, 4) : T.connect }

	/** A logo's opacity and scale: pale until the current reaches it, a step to white with a small spring, a step down at the exit. */
	const logoState = (t, f, on, key) => {
		const leaving = handover && f >= fi(T.exit)
		if (leaving) return { o: 0.85 * (1 - ease.inCubic(inv(T.exit, T.exit + F(4), t))), s: 1 }
		// C3: OpenProject enters the frame during the pan; it stays unseen until the camera has landed with it whole.
		if (concept === 'C3' && key === 'op' && f < fi(T.connect)) return { o: 0, s: 1 }
		if (f < fi(on)) return { o: 0.5, s: 1 }
		return { o: 1, s: 0.97 + 0.03 * spring(t - on, { freq: 3.4, zeta: 0.5 }) }
	}

	return function update(t) {
		const cam = L.camera(t)
		set(world, { transform: `translate(960 540) scale(${cam.z.toFixed(5)}) translate(${(-cam.x).toFixed(3)} ${(-cam.y).toFixed(3)})` })
		const f = fi(t)
		const powered = f >= fi(T.powerOn)
		const leaving = handover && f >= fi(T.exit)
		const calm = handover ? 1 - inv(T.exit, T.end - F(2), t) : 1
		const halfW = 960 / cam.z + R * 1.3, halfH = 540 / cam.z + R * 1.3
		const flash = new Map()
		for (const l of leaks) {
			if (f === l.f + 1) flash.set(l.b, C.cobalt400)
			else if (f === l.f + 2 && !flash.has(l.b)) flash.set(l.b, C450)
		}
		let arcs = 0
		arcLayer.setAttribute('stroke-width', (3.2 / cam.z).toFixed(2))

		for (const c of cells) {
			if (Math.abs(c.x - cam.x) > halfW || Math.abs(c.y - cam.y) > halfH) { c.g.setAttribute('display', 'none'); continue }
			const sx0 = (c.x - cam.x) * cam.z, sy0 = (c.y - cam.y) * cam.z
			const base = 1 - 0.56 * ss(360, 1060, Math.hypot(sx0, sy0 * 1.25))
			// Cells behind a logo or the name are out while it stands and flip back in on the handover.
			let present = 1
			// (the logos and the name are gone after four frames of the exit; the cells come back over the four after, done on frame 134)
			if (c.logo) present = handover ? ease.outCubic(inv(T.exit + F(4), T.exit + F(8), t)) : 0
			else if (c.underName) {
				const o0 = T.clear + F(c.q % 2 === 0 ? 0 : 1)
				present = 1 - ease.inCubic(inv(o0, o0 + F(3), t))
				if (handover && t >= T.exit) present = ease.outCubic(inv(T.exit + F(4), T.exit + F(8), t))
			}
			if (present <= 0.001) { c.g.setAttribute('display', 'none'); continue }
			c.g.setAttribute('display', 'inline')

			const since = c.arrivals.map((a) => f - fi(a)).filter((x) => x >= 0)
			const fIn = since.length ? Math.min(...since) : -99
			const tIn = c.arrivals.find((a) => fi(a) === f - fIn)
			const eIn = tIn !== undefined ? t - fi(tIn) / FPS : -1
			const charged = fIn >= 0 && !c.heart
			let fill = tailColour(fIn) || GHOST
			let level = tailLevel(fIn)
			// The live wire: the bridge cells settle a tone lighter than the ghost until the exit, instead of decaying away.
			if (c.bridge && fIn >= 4) { fill = mix(C450, GHOST, 1 - calm); level = 0.35 * calm }
			if (!tailColour(fIn) && !c.bridge && c.breath) fill = mix(GHOST, C.cobalt, calm * (0.18 + 0.14 * Math.sin((2 * Math.PI * t) / c.breath.p + c.breath.ph)))
			if (flash.has(c) && !c.heart) { fill = flash.get(c); level = Math.max(level, 0.5) }

			let s = 1, sx = 1
			const pre = c.arrivals.map((a) => f - fi(a)).find((x) => x >= -2 && x < 0)
			if (pre !== undefined) s = 1 - 0.035 * (3 + pre)
			else if (charged && eIn >= 0 && eIn < 0.8) s = 0.9 + 0.1 * spring(eIn, { freq: 4.2, zeta: 0.38 })
			for (const tp of T.pulse) {
				const e = t - tp - F(Math.abs(c.q))
				if ((c.bridge || c.heart) && e > 0 && e < 0.18) s *= 1 + 0.03 * Math.sin((Math.PI * e) / 0.18)
			}

			if (c.heart) {
				const on = f >= fi(T.connect)
				const gather = concept === 'C1' ? T.leave : T.connect
				if (t > gather - F(3) && t < gather) s *= 1 - 0.05 * inv(gather - F(3), gather, t)
				if (concept === 'C1' && f >= fi(T.leave)) {
					// C1: the Conduction cell powers on first and sends the current out.
					fill = C.orange
					s *= 0.84 + 0.16 * spring(t - T.leave, { freq: 3, zeta: 0.4 })
				} else if (on) {
					fill = C.orange
					s *= 0.84 + 0.16 * spring(t - T.connect, { freq: 3, zeta: 0.4 })
				}
				if (powered) s *= 1 + 0.045 * (1 - spring(t - T.powerOn, { freq: 3.4, zeta: 0.5 }))
				let showMark = fill === C.orange
				if (concept === 'C2' && on) {
					// C2: the meeting cell turns over, a width to nothing and back, and its back is the avatar.
					const p = clamp((t - T.connect) / F(8))
					const th = Math.PI * ease.inOutCubic(p)
					sx = Math.abs(Math.cos(th))
					showMark = th > Math.PI / 2
					fill = showMark ? C.orange : mix(C.white, C.cobalt200, th / (Math.PI / 2))
				}
				if (leaving) {
					// The handover: the cell turns back to plain field, a flip, never a rotation.
					const th = Math.PI * ease.inOutCubic(clamp((t - T.exit) / F(5)))
					sx = Math.abs(Math.cos(th))
					if (th > Math.PI / 2) { showMark = false; fill = GHOST; level = 0 }
				}
				c.mark.setAttribute('display', showMark ? 'inline' : 'none')
				set(c.hex, { fill, 'fill-opacity': fill === C.orange ? 1 : (base + (1 - base) * level).toFixed(3) })
			} else {
				set(c.hex, { fill, 'fill-opacity': (base + (1 - base) * level).toFixed(3) })
			}
			const sxAll = sx * s * (c.logo || c.underName ? present : 1)
			c.g.setAttribute('transform', sxAll === 1 && s === 1 ? '' : scaleAbout(sxAll, s, c.x, c.y))

			// The arc into this cell over the three frames before its charge.
			if (c.arcIn && c.src && !c.heart) {
				const fr = c.arrivals.map((a) => f - fi(a)).find((x) => x >= -2 && x <= 0)
				if (fr !== undefined && arcs < arcPool.length) {
					const span = fr === -2 ? [0.38, 0.64] : fr === -1 ? [0.38, 0.8] : [0.44, 0.96]
					set(arcPool[arcs++], { d: arcPath(c.src, c, span[0], span[1], f, c.q * 31 + c.r, 13), display: 'inline' })
				}
			}
		}
		for (const l of leaks) {
			if (f < l.f || f > l.f + 1 || arcs >= arcPool.length) continue
			const span = f === l.f ? [0.3, 0.76] : [0.44, 0.97]
			set(arcPool[arcs++], { d: arcPath(l.a, l.b, span[0], span[1], f, l.a.q * 13 + l.b.r * 7 + 3, l.pulse ? 16 : 11), display: 'inline' })
		}
		for (let i = arcs; i < arcPool.length; i++) arcPool[i].setAttribute('display', 'none')

		// The logos: pale, then powered on as the current arrives, a step down at the exit.
		for (const [node, key] of [[nc, 'nc'], [op, 'op']]) {
			const { o, s } = logoState(t, f, logoOn[key], key)
			const b = B[key]
			set(node, { opacity: o.toFixed(3), transform: s === 1 ? '' : scaleAbout(s, s, b.x + b.w / 2, b.y + b.h / 2), display: o <= 0.001 ? 'none' : 'inline' })
		}
		// The name: whole, white, on the bar 3 downbeat; it steps down with the logos at the exit.
		const nameO = !powered ? 0 : leaving ? 1 - ease.inCubic(inv(T.exit, T.exit + F(4), t)) : 1
		set(name, { display: nameO <= 0.001 ? 'none' : 'inline', opacity: nameO.toFixed(3), transform: powered ? scaleAbout(1 + 0.03 * (1 - spring(t - T.powerOn, { freq: 3.4, zeta: 0.5 })), 1 + 0.03 * (1 - spring(t - T.powerOn, { freq: 3.4, zeta: 0.5 })), B.name.x + B.name.w / 2, B.name.y + B.name.h / 2) : '' })
		if (closing) {
			// The line rises on beat 3.3, the url on the bar 4 downbeat: a step up from 12 px below over six frames.
			for (const [node, t0] of [[line, CLOSING_T.line], [url, CLOSING_T.url]]) {
				const p = ease.outCubic(inv(t0, t0 + F(6), t))
				set(node, { display: p <= 0 ? 'none' : 'inline', opacity: p.toFixed(3), transform: `translate(0 ${(12 * (1 - p)).toFixed(2)})` })
			}
		}
		// The circuit closes: for two frames a spark jumps the avatar's gap as the name powers on.
		const sparkOn = f >= fi(T.powerOn) && f < fi(T.powerOn) + 2
		if (sparkOn) set(spark, { display: 'inline', d: arcPath({ x: heart.x + 31, y: heart.y - 21 }, { x: heart.x + 31, y: heart.y + 21 }, 0, 1, f, 77, 5), 'stroke-width': (3 / cam.z).toFixed(2) })
		else spark.setAttribute('display', 'none')
	}
}

/* ------------------------------------------------------------ the sound */

/**
 * The sound of each concept, as cues in local time, in the opening's vocabulary: a mains hum that rises
 * with the charge, a crackle along the front panned where the cells are, an arc and a thud when the
 * circuit closes, two dry heartbeats, a dry power-on with a crisp click on the name, soft clicks as the
 * ground clears and as the tiles turn back. No bell, nothing tonal rings.
 */
export function connectCues(concept = 'C1', { handover = true, closing = false } = {}) {
	const L = closing ? CLOSING_LAYOUT : LAYOUT[concept]
	const END = closing ? CLOSING_T.end : DURATION
	const { cells, leaks } = buildCells(concept, L)
	const cues = []
	const cue = (t, kind, o = {}) => cues.push({ t, kind, ...o })
	const g = rand(9091)
	const click = (t, gain, pan = 0) => cue(t, 'click', { gain: +(gain * (0.8 + 0.4 * g())).toFixed(3), freq: Math.round(2200 + 800 * g()), decay: +(0.006 + 0.004 * g()).toFixed(4), pan: +pan.toFixed(3), seed: 60 + Math.floor(g() * 900), dry: true })
	const panAt = (x, t) => { const c = L.camera(t); return clamp(((x - c.x) * c.z) / 960, -1, 1) * 0.85 }

	cue(0, 'hum', {
		dur: END + (closing ? 0 : 1.0), base: 49, gain: 0.16, seed: 41,
		points: closing
			? [[0, 0, 110], [0.5, 0.18, 140], [T.leave, 0.4, 260], [1.6, 0.62, 520], [T.connect, 1, 2200], [2.3, 0.82, 1300], [3.0, 0.74, 1100], [3.6, 0.82, 1500], [T.powerOn, 0.62, 520], [4.4, 0.42, 380], [CLOSING_T.url, 0.3, 320], [6.6, 0.12, 260], [END, 0, 240]]
			: [[0, 0, 110], [0.5, 0.18, 140], [T.leave, 0.4, 260], [1.6, 0.62, 520], [T.connect, 1, 2200], [2.3, 0.82, 1300], [3.0, 0.74, 1100], [3.6, 0.82, 1500], [T.powerOn, 0.62, 520], [4.4, 0.42, 380], [DURATION, 0.2, 300], [DURATION + 1.0, 0, 240]],
	})
	cue(T.leave, 'charge', { dur: T.connect - T.leave, from: 260, to: 1900, gain: 0.05 })

	// The crackle: one event per cell a front charges, panned where the cell is on screen then.
	const events = []
	for (const c of cells) {
		if (c.heart || c.logo) continue
		for (const a of c.arrivals) {
			const cam = L.camera(a)
			if (Math.abs((c.x - cam.x) * cam.z) > 1070 || Math.abs((c.y - cam.y) * cam.z) > 650) continue
			const p = clamp((a - T.wake) / (T.connect - T.wake))
			events.push([+a.toFixed(4), +panAt(c.x, a).toFixed(3), +(0.25 + 0.75 * Math.pow(p, 1.6)).toFixed(3)])
		}
	}
	events.sort((a, b) => a[0] - b[0])
	cue(0, 'crackle', { events, gain: 0.3, seed: 21 })

	if (concept === 'C1') {
		// The Conduction cell powers on first: a small arc and a dry thud, then the current leaves.
		cue(T.leave, 'arc', { from: 5200, to: 900, dur: 0.07, gain: 0.16, seed: 33, dry: true })
		cue(T.leave, 'kick', { gain: 0.16, pitch: 90, end: 52, decay: 0.12, click: 0.05 })
	}
	// The circuit closes on the bar 2 downbeat: a big arc, a low thud on the hum's G, and the logos powering on.
	cue(T.connect, 'arc', { from: 7000, to: 180, dur: 0.2, gain: 0.34, index: 7, seed: 39 })
	cue(T.connect, 'impact', { gain: 0.42, from: 105, to: 49, decay: 0.7, seed: 13 })
	for (const x of [L.nc.x, L.op.x]) {
		const on = concept === 'C3' && x === L.op.x ? G(2, 4) : T.connect
		if (concept === 'C3' && x === L.nc.x) continue
		cue(on, 'powerOn', { gain: 0.28, from: 64, to: 48, decay: 0.14, bright: 0, seed: 51 + Math.round(x), dry: true, pan: panAt(x, on) })
		click(on, 0.3, panAt(x, on))
	}
	if (concept === 'C3') cue(G(2, 4), 'arc', { from: 6000, to: 400, dur: 0.12, gain: 0.2, seed: 35, pan: panAt(L.op.x, G(2, 4)) })
	// Sparks along the live wire: a small crackle per spark; the two heartbeats as short, dry thuds.
	cue(0, 'crackle', { events: leaks.filter((l) => !l.pulse).map((l) => [+(F(l.f) + F(1)).toFixed(4), +panAt(l.b.x, F(l.f)).toFixed(3), 0.4]).sort((a, b) => a[0] - b[0]), gain: 0.2, seed: 23, burst: 2 })
	T.pulse.forEach((t) => cue(t, 'kick', { gain: 0.2, pitch: 90, end: 52, decay: 0.12, click: 0.05 }))
	if (concept === 'C3') {
		// The return pulse: a crackle running right to left, one cell a frame.
		const pulse = leaks.filter((l) => l.pulse).map((l) => [+F(l.f).toFixed(4), +panAt(l.b.x, F(l.f)).toFixed(3), 0.7]).sort((a, b) => a[0] - b[0])
		cue(0, 'crackle', { events: pulse, gain: 0.26, seed: 27, burst: 2 })
		cue(G(3, 3), 'whoosh', { dur: 0.5, from: 1800, to: 500, panFrom: 0.6, panTo: -0.6, gain: 0.07, seed: 8 })
		cue(G(3, 3), 'whoosh', { dur: T.end - G(3, 3), from: 380, to: 2600, panFrom: -0.1, panTo: 0.25, gain: 0.08, seed: 6 })
	}
	if (concept === 'C2') {
		// The meeting cell turns over: a dry click as it goes edge-on.
		cue(T.connect, 'arc', { from: 6000, to: 1400, dur: 0.06, gain: 0.12, seed: 50, dry: true })
		click(T.connect + F(4), 0.24, 0)
	}
	// The ground under the name clears: soft dry clicks, one per cell row; then the name powers on.
	click(T.clear + F(1.5), 0.07, 0.05)
	click(T.clear + F(2.5), 0.07, -0.05)
	cue(T.powerOn, 'powerOn', { gain: 0.45, from: 64, to: 48, decay: 0.16, bright: 0, seed: 51, dry: true })
	cue(T.powerOn, 'click', { gain: 0.5, freq: 2600, seed: 61, dry: true })
	if (closing) {
		// The line: a soft dry click as it rises. The url, on the bar: the dry click that ends the film; the hum fades to silence.
		click(CLOSING_T.line + F(1), 0.12, 0)
		cue(CLOSING_T.url, 'click', { gain: 0.5, freq: 2600, seed: 62, dry: true })
	}
	// The handover: the logos and the name step down, the Conduction cell turns back, the ground returns: soft dry clicks.
	if (handover) {
		click(T.exit + F(2.5), 0.08, 0)
		click(T.exit + F(5.5), 0.06, -0.3)
		click(T.exit + F(6.5), 0.06, 0.3)
	}
	return cues
}

/* ------------------------------------------------------------ into a film */

/** Adds a concept to a film at `at` and records its cues; returns where the film's own first scene starts. */
export function addConnect(film, { at = 0, concept = 'C1', sound = true, handover = true, closing = false, lang = 'en' } = {}) {
	const dur = closing ? CLOSING_T.end : DURATION
	film.scene(closing ? 'closing-connect' : 'opening-connect', at, at + dur, (ctx) => {
		const update = buildConnect(ctx.g, { defs: ctx.defs, concept, handover: closing ? false : handover, closing, lang })
		return (t) => update(t - at)
	}, closing ? { post: 0.001 } : {})
	if (sound) for (const c of connectCues(concept, { handover: closing ? false : handover, closing })) film.cue(at + c.t, c.kind, (({ t, kind, ...o }) => o)(c))
	return at + dur
}

export const CONNECT = { duration: DURATION, bars: BARS, bpm: BPM, fps: FPS, T, G, layout: LAYOUT, world: { R, GAP, ROUND, PITCH, ROW } }
