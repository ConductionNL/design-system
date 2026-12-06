/**
 * What the three Connect intro storyboards share: the meta and the frame helper. Every frame is drawn by
 * the concept's own builder (../concepts.js) at its key time, so an approved still is the frame the
 * animation passes through.
 *
 *   board.html?film=opening-connect&v=C1   (board i sits at t = i + 0.5; 16:9, 1920 x 1080)
 */
import { el } from '../../_lib/stage.js'
import { C } from '../../_lib/brand.js'
import { buildConnect, loadConnectAssets, CONNECT } from '../concepts.js'

export const { T, G } = CONNECT
export const s = (t) => t.toFixed(2)
const SPB = 60 / CONNECT.bpm
export const bb = (t) => { const b = Math.floor(t / SPB + 1e-6); return `${Math.floor(b / 4) + 1}.${(b % 4) + 1}` }
export const span = (a, b) => `${bb(a)}-${bb(b - 1e-4)}`

export const REFERENCES = [
	{ name: 'Conduction opening (preview/films/opening/)', url: 'preview/films/opening/index.html', borrow: 'The field, the current (a sharp white front decaying in steps), the one orange cell, stepped states on whole frames, the dry click to end and the handover ground.' },
	{ name: 'Nextcloud brand page (nextcloud.com/brand)', url: 'https://nextcloud.com/brand/', borrow: 'The white logo on blue, the stacked arrangement with the name under the mark, clear space half the mark\'s height on all sides, never altered or overlapped.' },
	{ name: 'OpenProject logo (screens-src/openproject/logos/logo-wit.svg)', url: 'screens-src/openproject/logos/logo-wit.svg', borrow: 'The white logo with the wordmark, as the October boards use it.' },
	{ name: 'Canonical lockup (preview/print/business-cards.html)', url: 'preview/print/business-cards.html', borrow: 'The avatar flush left of the wordmark (C2); under the cell the wordmark is a label at 0.62 of that height (C1, C3).' },
]

export function conceptMeta(id, title, logline, timing) {
	return {
		id,
		format: '16x9',
		fps: CONNECT.fps,
		bpm: CONNECT.bpm,
		bars: CONNECT.bars,
		duration: CONNECT.duration,
		timing: `${CONNECT.duration} s = ${CONNECT.bars} bars at ${CONNECT.bpm} BPM, ${CONNECT.fps} fps (135 frames, 45 per bar). ${timing}`,
		words: 1,
		title,
		logline,
		layer: 'brand',
		references: REFERENCES,
		background: C.cobalt,
		safe: { top: 96, bottom: 150, left: 120, right: 120 },
	}
}

/**
 * The partner logos, loaded once before the harness builds the frames (it builds every scene before it is
 * ready, and only loads the brand assets itself). A <use> resolves its href in the whole document, so the
 * symbols live in a hidden <svg> of their own.
 */
const holder = el('svg', { width: 0, height: 0, 'aria-hidden': 'true', style: 'position:absolute;width:0;height:0;overflow:hidden' }, document.body)
await loadConnectAssets(el('defs', {}, holder))

/** A frame at key time `key` of concept `concept`. */
export const at = (concept, key) => (ctx) => {
	const update = buildConnect(ctx.g, { defs: ctx.defs, concept })
	return () => update(key)
}
