import { parseColour } from './colour.mjs'
import { pageComponent } from './pagebg.mjs'

// Pairing and property comparison for compdiff. Pure functions over the extractor's output.

// Backgrounds use a tighter colour threshold: the work-ground grey #f5f6f8 against white is a channel delta of 10.
export const THRESHOLDS = { spacing: 2, font: 0.5, size: 8, color: 12, background: 4, weight: 100 }

const CARDLIKE = new Set(['card', 'dialog-card', 'dialog'])
const group = (c) => (CARDLIKE.has(c.role) ? 'card' : c.role)

export function norm (s) {
	return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[0-9]+/g, ' ').replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim()
}
const tokens = (s) => new Set(norm(s).split(' ').filter((t) => t.length > 1))
function titleSimilarity (a, b) {
	const na = norm(a), nb = norm(b)
	if (!na || !nb) return 0
	if (na === nb) return 1
	if ((na.length >= 4 && nb.includes(na)) || (nb.length >= 4 && na.includes(nb))) return 0.8
	const ta = tokens(a), tb = tokens(b)
	const inter = [...ta].filter((t) => tb.has(t)).length
	return inter / (ta.size + tb.size - inter || 1)
}
const TITLED = (c) => CARDLIKE.has(c.role) && c.title
// A figure tile: a card whose "title" is its number ("7", "3,4"). The number follows the data, so it is no title to pair
// by; such tiles pair by position and their values are reported as data.
export const isFigure = (c) => CARDLIKE.has(c.role) && !!c.title && /\d/.test(c.title) && !norm(c.title)
const inside = (o, i) => i.x >= o.x - 4 && i.x + i.w <= o.x + o.w + 4 && i.y >= o.y - 4 && i.y + i.h <= o.y + o.h + 4
// The band the page title sits on (a greeting band across the page), drawn as a card on one side and as the header's
// ground on the other: a page-wide untitled-or-same-titled card around the page header. It is part of the page header
// (compareProps reports its height as band.h), not a card of its own.
export function headerBandCard (list) {
	const ph = list.find((c) => c.role === 'pageHeader')
	if (!ph) return null
	return list.find((c) => c.role === 'card' && c.rect.w >= 1440 * 0.9 && inside(c.rect, ph.rect)
		&& (!c.title || norm(c.title) === norm(ph.title))) || null
}

export function pairComponents (board, live, H) {
	// Every card pairs, including each card of a deck (a column of same-width widgets is a deck too). Only the cards
	// past a deck's first that find no counterpart are left out: how many cards a deck holds follows the data.
	const pairs = []
	const usedB = new Set(), usedL = new Set()
	const take = (b, l, by) => { usedB.add(b); usedL.add(l); pairs.push({ board: b, live: l, by, name: b.title && !isFigure(b) && b.role !== 'tabs' && b.role !== 'table' && b.role !== 'toolbar' && b.role !== 'pager' && b.role !== 'map' ? b.title : `${b.role}@${Math.round(b.rect.x)},${Math.round(b.rect.y)}` }) }
	// A header band drawn as a card nests what it holds one level deeper on that side only: count depth without it.
	const bandB = headerBandCard(board), bandL = headerBandCard(live)
	const depthOf = (c, band) => (c.depth || 0) - (band && c !== band && (c.depth || 0) > 0 && inside(band.rect, c.rect) ? 1 : 0)
	const pos = (b, l) => {
		const cx = (r) => r.x + r.w / 2
		// A popup's nesting follows where the library mounts it (NcActions teleports its menu out of the panel), not the
		// page, so two popups are not kept apart by their depth.
		const depth = b.popup && l.popup ? 0 : Math.abs(depthOf(b, bandB) - depthOf(l, bandL))
		return Math.abs(cx(b.rect) - cx(l.rect)) / 1440 + 0.5 * Math.abs(b.rect.y - l.rect.y) / H + Math.abs(b.rect.w - l.rect.w) / 1440 + 0.2 * depth
	}
	// 0. Chrome parts (compdiff --chrome, chrome.js) pair only within their part ("nav: item" with "nav: item").
	pairChrome(board, live, take)
	// 1. The page header pairs with the page header.
	const bh = board.find((c) => c.role === 'pageHeader'), lh = live.find((c) => c.role === 'pageHeader')
	if (bh && lh) take(bh, lh, 'role')
	// A lone pager pairs with the lone pager: it sits under a list whose length follows the data.
	const bp = board.filter((c) => c.role === 'pager'), lp = live.filter((c) => c.role === 'pager')
	if (bp.length === 1 && lp.length === 1) take(bp[0], lp[0], 'role')
	// 2. Title text, exact then fuzzy; ties broken by position.
	for (const minSim of [1, 0.5]) {
		const cand = []
		for (const b of board) {
			if (usedB.has(b) || !TITLED(b)) continue
			for (const l of live) {
				if (usedL.has(l) || !TITLED(l) || group(b) !== group(l)) continue
				// The same title in another column is another widget (a side panel's "Alle zaken" against the page's).
				const overlap = Math.min(b.rect.x + b.rect.w, l.rect.x + l.rect.w) - Math.max(b.rect.x, l.rect.x)
				if (overlap <= 0) continue
				const s = titleSimilarity(b.title, l.title)
				if (s >= minSim) cand.push({ b, l, cost: (1 - s) + pos(b, l) })
			}
		}
		cand.sort((x, y) => x.cost - y.cost)
		for (const { b, l } of cand) if (!usedB.has(b) && !usedL.has(l)) take(b, l, minSim === 1 ? 'title' : 'title~')
	}
	// 2b. An untitled card whose lead line (a KPI tile's label over its value) is a title on the other side, in the same
	// column: one card, drawn with a heading on one side and a plain label on the other. compareProps reports the header.
	const lead = (t, u) => t.title && !isFigure(t) && !u.title && u.lead && CARDLIKE.has(t.role) && group(t) === group(u) && norm(u.lead) === norm(t.title)
		&& Math.min(t.rect.x + t.rect.w, u.rect.x + u.rect.w) - Math.max(t.rect.x, u.rect.x) > 0.5 * Math.min(t.rect.w, u.rect.w)
	for (const b of board) {
		if (usedB.has(b)) continue
		const l = live.filter((x) => !usedL.has(x) && (lead(b, x) || lead(x, b))).sort((x, y) => pos(b, x) - pos(b, y))[0]
		if (l) take(b, l, 'lead')
	}
	// 2c. Figure tiles pair with figure tiles by position: a row of KPI tiles whose numbers differ ("1" against "0")
	// is the same row. compareProps reports the numbers as data.
	const figs = []
	for (const b of board) {
		if (usedB.has(b) || !isFigure(b)) continue
		for (const l of live) {
			if (usedL.has(l) || !isFigure(l) || group(b) !== group(l) || !!b.popup !== !!l.popup) continue
			if (Math.abs(b.rect.y - l.rect.y) > Math.max(48, b.rect.h, l.rect.h)) continue
			const cost = pos(b, l)
			if (cost <= 0.2) figs.push({ b, l, cost })
		}
	}
	figs.sort((x, y) => x.cost - y.cost)
	for (const { b, l } of figs) if (!usedB.has(b) && !usedL.has(l)) take(b, l, 'figure')
	// 3. Role and position for the rest. A titled component only pairs by position with an untitled one or a
	// near neighbour, so two different widgets are not compared as one.
	const cand = []
	for (const b of board) {
		if (usedB.has(b) || b.role === 'chrome') continue
		for (const l of live) {
			if (usedL.has(l) || group(b) !== group(l)) continue
			// A toolbar starts where the row starts; how far it reaches follows what the row holds, so its width and centre
			// do not keep it from its counterpart on the same line.
			if (b.role === 'toolbar' && Math.abs(b.rect.y - l.rect.y) > 24 && Math.abs(b.rect.w - l.rect.w) > 8) continue
			// A table starts where its frame starts; how wide it runs follows its columns (a board's table wider than its card),
			// so a table at the same top-left corner is its counterpart whatever its width.
			const corner = b.role === 'table' && Math.abs(b.rect.y - l.rect.y) <= 24 && Math.abs(b.rect.x - l.rect.x) <= 8
			let cost = (b.role === 'toolbar' && Math.abs(b.rect.y - l.rect.y) <= 24) || corner ? Math.abs(b.rect.x - l.rect.x) / 1440 + 0.5 * Math.abs(b.rect.y - l.rect.y) / H : pos(b, l)
			if (!!b.record !== !!l.record) cost += 0.15
			// An open menu is not the row it opened from: a popup pairs by position only with a popup.
			if (!!b.popup !== !!l.popup) continue
			// A table in a titled card is that card's table: it pairs with a table in a card of the same title.
			// Two cards of one family ("StUF-ZKN-endpoints", "StUF-ZKN-auditlog") share words, not a title.
			if (b.role === 'table' && b.inCard && l.inCard && titleSimilarity(b.inCard, l.inCard) < 0.8) continue
			// Tables whose columns share no name are two tables (one missing on a side), however they sit in order.
			if (b.role === 'table' && b.headText && l.headText) {
				const sim = titleSimilarity(b.headText, l.headText)
				if (sim < 0.2) continue
				cost += (1 - sim) * 0.1
			}
			if (b.title && l.title && CARDLIKE.has(b.role)) cost += 0.12
			// Two cards with different titles are a pair only as near neighbours or in the same grid slot (a board column
			// titled by its data); a titled card and an untitled one only within a card's height of each other.
			if (CARDLIKE.has(b.role) && (b.title || l.title)) {
				const dy = Math.abs(b.rect.y - l.rect.y)
				const slot = Math.abs(b.rect.x - l.rect.x) <= 4 && Math.abs(b.rect.w - l.rect.w) <= 2
				if (b.title && l.title ? dy > 48 && !slot : dy > Math.max(48, b.rect.h, l.rect.h)) continue
			}
			if (cost <= 0.2) cand.push({ b, l, cost })
		}
	}
	cand.sort((x, y) => x.cost - y.cost)
	for (const { b, l } of cand) if (!usedB.has(b) && !usedL.has(l)) take(b, l, 'position')
	// A component that starts below the captured frame is measured only as a counterpart: unpaired, it is not counted.
	// A component under 4px in either direction is a sliver (the page squeezed to the 1px under the bar of a header-only
	// frame): nothing of it can be seen or cropped, so unpaired it is not counted either.
	const counted = (c) => (!c.record || c.record.index === 0) && !c.belowFrame && c !== bandB && c !== bandL && c.rect.w >= 4 && c.rect.h >= 4
	// An untitled card that only frames a paired table (and its pager) is that table's frame: one side may draw the
	// frame as a card, the other as the table's own border. It is neither missing nor extra.
	const hugs = (o, i) => i.x >= o.x - 4 && i.x + i.w <= o.x + o.w + 4 && i.y >= o.y - 4 && i.y + i.h <= o.y + o.h + 4
	const frameOnly = (c, side) => {
		if (c.role !== 'card' || c.title) return false
		const inner = pairs.map((p) => p[side]).filter((x) => hugs(c.rect, x.rect))
		const table = inner.find((x) => x.role === 'table')
		if (!table || inner.some((x) => !['table', 'pager', 'toolbar'].includes(x.role))) return false
		const bottom = Math.max(...inner.map((x) => x.rect.y + x.rect.h))
		// Under the table the frame may hold a count line ("6 van 6 · 20 per pagina") where the other side draws a pager.
		const others = (side === 'board' ? board : live).filter((x) => x !== c && x.role !== 'card' && hugs(c.rect, x.rect) && !inner.includes(x))
		return table.rect.w >= c.rect.w - 8 && table.rect.y - c.rect.y <= 24 && c.rect.y + c.rect.h - bottom <= 72 && others.length === 0
	}
	// A pager right under a paired table belongs to it: whether a list has page links follows how many rows it holds.
	const tablePager = (c, side) => c.role === 'pager' && pairs.some((p) => p[side].role === 'table'
		&& Math.abs(c.rect.y - (p[side].rect.y + p[side].rect.h)) <= 24 && Math.abs(c.rect.x - p[side].rect.x) <= 8)
	// A table inside a paired card whose counterpart draws the same rows without a table (a board's grid of divs for
	// "Werkvoorraad per zaaktype") is that card's content, compared with the card: neither missing nor extra.
	const cardTable = (c, side) => {
		if (c.role !== 'table') return false
		const other = side === 'board' ? 'live' : 'board'
		return pairs.some((p) => p[side].role === 'card' && hugs(p[side].rect, c.rect)
			&& !(other === 'board' ? board : live).some((x) => x.role === 'table' && hugs(p[other].rect, x.rect)))
	}
	return {
		pairs,
		missing: board.filter((c) => !usedB.has(c) && counted(c) && !frameOnly(c, 'board') && !tablePager(c, 'board') && !cardTable(c, 'board')),
		extra: live.filter((c) => !usedL.has(c) && counted(c) && !c.offBoard && !frameOnly(c, 'live') && !tablePager(c, 'live') && !cardTable(c, 'live')),
	}
}

// Chrome parts whose set follows what the reader sees (which apps are pinned, which nav items and tiles there are): they
// pair by label only, so an item one side lacks is missing or extra, never compared with another item. The other parts
// pair by label first and then in reading order (the icon buttons of a bar, whose names may differ per language).
const BY_LABEL = /^(nav: (item|caption)|header: (app link|menu item|menu text)|appmenu: (tile|section|text|title))$/
function pairChrome (board, live, take) {
	const order = (a, b) => (Math.abs(a.rect.y - b.rect.y) > 8 ? a.rect.y - b.rect.y : a.rect.x - b.rect.x)
	const B = board.filter((c) => c.role === 'chrome')
	// An area the board does not draw at all (the app navigation beside a board of the top bar and its menu) is not
	// the board's: its live parts are neither paired nor extra. An area the board draws and live lacks stays missing.
	const area = (c) => c.part.split(':')[0]
	const drawn = new Set(B.map(area))
	const L = live.filter((c) => c.role === 'chrome')
	for (const c of L) if (!drawn.has(area(c))) c.offBoard = true
	for (const part of [...new Set(B.map((c) => c.part))]) {
		const bs = B.filter((c) => c.part === part).sort(order), ls = L.filter((c) => c.part === part).sort(order)
		const usedL = new Set(), restB = []
		for (const b of bs) {
			const l = b.label ? ls.find((x) => !usedL.has(x) && x.label && norm(x.label) === norm(b.label)) : null
			if (l) { usedL.add(l); take(b, l, 'part') } else restB.push(b)
		}
		const restL = () => ls.filter((x) => !usedL.has(x))
		if (BY_LABEL.test(part)) {
			// A label that reads the same but for a word or an ending ("Ondernemingen" against "Onderneming") is the same item.
			for (const b of restB) {
				const l = restL().map((x) => ({ x, s: titleSimilarity(b.label, x.label) })).filter((c) => c.s >= 0.5).sort((p, q) => q.s - p.s)[0]
				if (l) { usedL.add(l.x); take(b, l.x, 'part~') }
			}
			continue
		}
		for (const b of restB) {
			const l = restL()[0]
			if (l) { usedL.add(l); take(b, l, 'part order') }
		}
	}
}

function flatten (obj, prefix = '', out = {}) {
	if (obj === null || obj === undefined) { if (prefix) out[prefix] = null; return out }
	if (Array.isArray(obj)) return out
	if (typeof obj !== 'object') { out[prefix] = obj; return out }
	for (const [k, v] of Object.entries(obj)) flatten(v, prefix ? `${prefix}.${k}` : k, out)
	return out
}
const SKIP = /^(role|title|depth|frame|cls|libClass|legacyQuickActions|belowFrame|popup|inCard|headText|wrapped)$|^record\.|content\.centred|^rect\.(x|y)$|firstRowFont|rowPadding|header\.rowHeight|separatorColor|subtitle\.(color|lineHeight)$|\.label$|^quickActions\.offset/
// Properties whose value follows the data (row counts, text length), reported but never flagged.
const DATA = /^rect\.h$|^pages$|^cell\.background$|^head\.background$/
// Card padding and gap depend on where the DOM puts its padding (card vs header vs body); the effective insets
// (header.titleInset*, content.*Inset*, content.gapBelowTitle) measure what the eye sees and carry the flags.
const STRUCTURAL = /^props\.(padding\.|gap$|margin\.)|^header\.rowBorderBottom$/

function kind (p) {
	if (/^quickActions\.separate$/.test(p)) return 'placement'
	if (p === 'structure') return 'structure'
	// A chrome part's state: which item is current, whether it shows a count, a field or a button, a gradient.
	if (/^props\.(.*\.)?(current|badge|shape|icon|gradient|present)$/.test(p)) return 'state'
	// The number a badge shows (the bell's 3, a nav item's 42): another number is another state, flagged like one.
	if (/^props\.count\.text$/.test(p)) return 'state'
	if (/^props\.(.*\.)?(w|minWidth)$/.test(p)) return 'size'
	if (/(^|\.)(actions|tabCount|controls|buttons)$/.test(p)) return 'chrome'
	if (/[cC]olor$|background/.test(p)) return 'color'
	if (/boxShadow/.test(p)) return 'shadow'
	if (/(^|\.)border\.|borderBottom$|rowBorderBottom$|separator$|indicator$|controlBorder$|^props\.border/.test(p) && !/[Rr]adius/.test(p)) return 'border'
	if (/fontSize|letterSpacing/.test(p)) return 'font'
	if (/fontWeight/.test(p)) return 'weight'
	// An icon drawn in outline against one drawn filled (chrome.js glyphStyle) is another icon style.
	if (/textTransform|fontFamily|iconStyle$/.test(p)) return 'category'
	if (/^rect\.(w|h)$/.test(p)) return 'size'
	return 'spacing'
}
const rgba = parseColour

export function compareProps (b, l) {
	const role = b.role
	const [bb, lb] = pairButtons(b, l)
	const fb = flatten(bb), fl = flatten(lb)
	const rows = []
	// A legacy measurement whose quick actions sat in a separate row has no button count for them: skip the count.
	if (b.legacyQuickActions || l.legacyQuickActions) { delete fb.buttons; delete fl.buttons }
	// A toolbar that wrapped holds whatever the data put on its lines (a search row, more chips): its control count follows.
	if (b.wrapped || l.wrapped) { delete fb.controls; delete fl.controls }
	// A figure tile's number follows the data: reported, never flagged.
	if (isFigure(b) && isFigure(l)) rows.push({ prop: 'value', board: b.title, live: l.title, delta: null, flag: null })
	// Chrome presence: a title row on one side only.
	if (CARDLIKE.has(role) && !!b.header !== !!l.header) rows.push({ prop: 'header (title row)', board: b.header ? 'present' : 'absent', live: l.header ? 'present' : 'absent', delta: null, flag: 'chrome' })
	const keys = [...new Set([...Object.keys(fb), ...Object.keys(fl)])]
	for (const p of keys) {
		if (SKIP.test(p)) continue
		// The page header's container box and its action count repeat what its buttons already show.
		if (role === 'pageHeader' && /^rect\.|^header\.actions$/.test(p)) continue
		// A chrome part carries its own sizes and insets in props; its box only places it.
		if (role === 'chrome' && /^rect\./.test(p)) continue
		const vb = fb[p], vl = fl[p]
		if (vb === undefined && vl === undefined) continue
		const k = kind(p)
		let delta = null, flag = null
		if (typeof vb === 'number' && typeof vl === 'number') delta = Math.round((vl - vb) * 10) / 10
		if (CARDLIKE.has(role) && STRUCTURAL.test(p)) {
			flag = null
		} else if (vb === undefined || vl === undefined || vb === null || vl === null) {
			// Only one side has this property (no title row, no content); presence is reported through the chrome row.
			if (k === 'border' && (vb || vl)) flag = 'border'
		} else if (k === 'chrome') {
			if (role === 'card' || role === 'dialog-card' || role === 'dialog') { if ((vb > 0) !== (vl > 0)) flag = 'chrome' } else if (vb !== vl) flag = 'chrome'
		} else if (k === 'border') {
			if ((vb > 0) !== (vl > 0)) flag = 'border' + (vb > 0 ? ' absent on live' : ' extra on live')
			else if (Math.abs(delta) > 0.5) flag = 'border'
		} else if (k === 'color') {
			const cb = rgba(vb), cl = rgba(vl)
			if (cb && cl) {
				const transparentB = cb[3] < 0.05, transparentL = cl[3] < 0.05
				if (!(transparentB && transparentL) && (transparentB !== transparentL || Math.max(...[0, 1, 2].map((i) => Math.abs(cb[i] - cl[i]))) > (/background/i.test(p) ? THRESHOLDS.background : THRESHOLDS.color) || Math.abs(cb[3] - cl[3]) > 0.15)) flag = 'color'
			}
		} else if (k === 'shadow') {
			if ((vb === 'none') !== (vl === 'none')) flag = 'shadow' + (vb === 'none' ? ' extra on live' : ' absent on live')
		} else if (k === 'structure') {
			if (foldStructure(vb) !== foldStructure(vl)) flag = 'structure differs'
		} else if (k === 'state') {
			if (String(vb) !== String(vl)) flag = 'state'
		} else if (k === 'placement') {
			if (vb !== vl) flag = 'chrome placement'
		} else if (k === 'category') {
			if (String(vb).toLowerCase() !== String(vl).toLowerCase()) flag = 'style'
		} else if (CARDLIKE.has(role) && STRUCTURAL.test(p)) {
			flag = null
		} else if (typeof delta === 'number' && !DATA.test(p)) {
			const t = k === 'font' ? THRESHOLDS.font : k === 'weight' ? THRESHOLDS.weight - 1 : k === 'size' ? THRESHOLDS.size : THRESHOLDS.spacing
			if (Math.abs(delta) > t) flag = k
		}
		rows.push({ prop: p, board: vb ?? null, live: vl ?? null, delta, flag })
	}
	// Text placed off-card (screen-reader-only text at -10000px) is not a rendered inset.
	for (const r of rows) if (/^content\./.test(r.prop) && ((typeof r.board === 'number' && r.board < -4) || (typeof r.live === 'number' && r.live < -4))) r.flag = null
	// A cell's padding is how one side places its text; where the text starts is what people see. When the text starts
	// at the same place (the board pads the name cell around its icon, the app gives the icon a column of its own), the
	// padding is reported but not flagged; textInsetLeft carries the flag when the text moves.
	for (const part of ['cell', 'head']) {
		const tb = fb[`${part}.textInsetLeft`], tl = fl[`${part}.textInsetLeft`]
		if (typeof tb !== 'number' || typeof tl !== 'number' || Math.abs(tb - tl) > THRESHOLDS.spacing) continue
		for (const r of rows) if (r.prop === `${part}.paddingLeft`) r.flag = null
	}
	// Content insets mean nothing when either side centres its content (empty state): report, do not flag.
	if (fb['content.centred'] || fl['content.centred']) for (const r of rows) if (/^content\.(firstRowInsetLeft|minInsetLeft|gapBelowTitle|insetTop)$/.test(r.prop)) r.flag = null
	// A border colour only matters where both sides draw that border: a zero-width border has no colour to see.
	for (const r of rows) {
		if (!r.flag || !/[bB]orderColor$/.test(r.prop)) continue
		const width = borderWidthKey(r.prop, fb, fl)
		if (!width || !(fb[width] > 0 && fl[width] > 0)) r.flag = null
	}
	return rows
}
// The width that goes with a border colour property: props.borderColor -> props.border.top, controlBorderColor ->
// controlBorder, x.borderColor -> x.border.
function borderWidthKey (prop, fb, fl) {
	const stem = prop.replace(/[cC]olor$/, '')
	const capital = stem.endsWith('Border')
	for (const k of capital ? [stem] : [`${stem}.top`, stem, `${stem}Top`]) if (k in fb || k in fl) return k
	return null
}
// Page-header buttons pair by label (labels are only used to pair, never compared), the rest by order from the right.
function pairButtons (b, l) {
	if (!Array.isArray(b.buttons) || !Array.isArray(l.buttons)) return [b, l]
	const bb = { ...b, btn: {}, buttons: b.buttons.length }, lb = { ...l, btn: {}, buttons: l.buttons.length }
	const restL = [...l.buttons], restB = []
	for (const x of b.buttons) {
		const i = restL.findIndex((y) => norm(y.label) && norm(y.label) === norm(x.label))
		if (i >= 0) { const { label, ...vx } = x; const { label: _l, ...vy } = restL.splice(i, 1)[0]; bb.btn[norm(label).replace(/ /g, '_')] = vx; lb.btn[norm(label).replace(/ /g, '_')] = vy } else restB.push(x)
	}
	// Icon-only buttons (app launchers, overflow menus) have no reliable counterpart: only labelled ones pair by order.
	restB.splice(0, restB.length, ...restB.filter((x) => norm(x.label))); restL.splice(0, restL.length, ...restL.filter((x) => norm(x.label)))
	// Buttons with different labels are different buttons: they only count, they are not compared with each other.
	return [bb, lb]
}

export function scoreComponent (rows) {
	let s = 0
	for (const r of rows) {
		if (!r.flag) continue
		if (/chrome|border|shadow/.test(r.flag)) s += 3
		else s += 1 + Math.min(Math.abs(r.delta || 0) / 8, 2)
	}
	return Math.round(s * 10) / 10
}

// Measurements taken before the header-count fixes: tab buttons inside the header area were counted as header
// buttons, and a quick-actions row next to the page header came out as a missing or extra toolbar. Correct both
// from the stored data. Measurements that carry quickActions are already right and pass unchanged.
export function normalizeLegacy (r) {
	const ph = (r.components || []).find((c) => c.role === 'pageHeader')
	if (!ph || ph.board.quickActions || ph.live.quickActions) return r
	const within = (o, i) => i.x >= o.x - 2 && i.y >= o.y - 2 && i.x + i.w <= o.x + o.w + 2 && i.y + i.h <= o.y + o.h + 2
	for (const side of ['board', 'live']) {
		const h = ph[side]
		for (const t of r.components.filter((c) => c.role === 'tabs')) {
			if (within(h.rect, t[side].rect) && Array.isArray(h.buttons) && h.buttons.length >= t[side].tabCount) h.buttons = h.buttons.slice(0, h.buttons.length - t[side].tabCount)
		}
		h.quickActions = { separate: false }
	}
	const near = (h, t) => t.role === 'toolbar' && t.rect.y < h.rect.y + h.rect.h && t.rect.y + t.rect.h > h.rect.y
	if (r.extraOnLive.some((t) => near(ph.live, t))) {
		r.extraOnLive = r.extraOnLive.filter((t) => !near(ph.live, t))
		ph.live.quickActions = { separate: true }
		ph.live.legacyQuickActions = true
	}
	if (r.missingOnLive.some((t) => near(ph.board, t))) {
		r.missingOnLive = r.missingOnLive.filter((t) => !near(ph.board, t))
		ph.board.legacyQuickActions = true
	}
	return r
}

// Adds the page background, when measured, as a component of its own (once).
export function addPage (r) {
	if (!r.page || (r.components || []).some((c) => c.role === 'page')) return r
	const c = pageComponent(r.page, r.height)
	if (c) r.components.push(c)
	return r
}

// ---- Elements: every visible control, field, chip, badge and list row -------------------------------------------
const EGROUP = { button: 'ctl', pill: 'ctl', badge: 'ctl', field: 'field', toggle: 'toggle', row: 'row' }
// Sitting in a record card is not a control: a widget's button pairs by its label whether or not its column of widgets
// reads as a deck on one side.
const ekey = (e) => `${EGROUP[e.kind]}|${e.inControl === 'record card' ? '' : norm(e.inControl || '')}|${norm(e.label)}`
const styleKey = (e) => [e.kind, Math.round(e.props.h / 4), e.props.borderRadius, e.props.background, e.props.border, e.props.fontSize].join('|')

// Pairs elements: by label (within control, field, toggle or row), then repeated groups (same container and style)
// by kind and order, so row and chip counts that follow the data do not count as missing or extra.
// Elements pair by order or position only when they play the same part: a count nested in a chip does not stand for
// a chip, and a control (the "Volgen" button) does not stand for a status tag. Stored runs without the flag pass.
const nested = (e) => !!e.inControl && e.inControl !== 'record card'
const sameRole = (b, l) => nested(b) === nested(l) && (b.interactive === undefined || l.interactive === undefined || b.interactive === l.interactive)
// A list's tags (each record's type pill, in its row) do not stand for a set of tags outside the rows (the active-filter
// chips in the toolbar). Two lone tags in the same place still pair by position.
const TAG = new Set(['pill', 'badge'])
const rowsApart = (b, l) => (b.count > 1 || l.count > 1) && TAG.has(b.rep.kind) && TAG.has(l.rep.kind) && b.rep.inRow !== undefined && l.rep.inRow !== undefined && b.rep.inRow !== l.rep.inRow

const holds = (r, e) => { const cx = e.rect.x + e.rect.w / 2, cy = e.rect.y + e.rect.h / 2; return cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h }
// The innermost paired card whose box on that side holds the element's centre.
const cardOf = (e, cards, side) => cards.filter((c) => holds(c[side].rect, e)).sort((a, b) => a[side].rect.w * a[side].rect.h - b[side].rect.w * b[side].rect.h)[0]

// Whether `short` is the initials of the name `long`: "SV" of "Sanne Verhoeven", "BvdB" or "BB" of "Bas van den
// Berg" (every word, or the first and last word), "NE" of "Noor El Idrissi" (the first two words). Two to four
// letters, the name two words or more.
export function initialsOf (short, long) {
	const s = (short || '').trim().toLowerCase(), words = (long || '').trim().split(/\s+/).filter((w) => /^\p{L}/u.test(w))
	if (!/^\p{L}{2,4}$/u.test(s) || words.length < 2) return false
	const all = words.map((w) => w[0]).join(''), ends = words[0][0] + words[words.length - 1][0], firstTwo = words[0][0] + words[1][0]
	return [all, ends, firstTwo].some((c) => c.toLowerCase() === s)
}

// cards: the paired cards ({ board, live } components). An element pairs by label inside its own paired card first. It
// never takes a label from another paired card that draws that label itself: the third "Kritiek" of a table whose live
// copy has two is missing there, not paired with the "Kritiek" of the card below.
export function pairElements (B = [], L = [], H = 2000, cards = []) {
	const pairs = [], usedB = new Set(), usedL = new Set()
	const byKey = new Map()
	for (const l of L) { if (!norm(l.label)) continue; const k = ekey(l); if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(l) }
	const liveCard = new Map(L.map((l) => [l, cardOf(l, cards, 'live')]))
	const drawsOwn = (card, key) => B.some((x) => norm(x.label) && ekey(x) === key && holds(card.board.rect, x))
	for (const b of B) {
		if (!norm(b.label)) continue
		const key = ekey(b), card = cardOf(b, cards, 'board')
		const fits = (x) => { const c = liveCard.get(x); return !c || c === card || !drawsOwn(c, key) }
		// Of the live elements with the same label, the nearest: in a deck of cards the same tag repeats on every card.
		const near = (x) => (card && liveCard.get(x) === card ? 0 : 1e6) + Math.abs(x.rect.x - b.rect.x) + Math.abs(x.rect.y - b.rect.y)
		const l = (byKey.get(key) || []).filter((x) => !usedL.has(x) && fits(x)).sort((x, y) => near(x) - near(y))[0]
		if (l) { usedB.add(b); usedL.add(l); pairs.push({ board: b, live: l, by: 'label' }) }
	}
	// A control whose accessible name starts with its visible text and a colon ("Beschikbaar: routering stelt je in de
	// wachtrij") is the control the other side names by that text: one control, not one missing and one extra.
	const named = (long, short) => { const a = (long || '').trim().toLowerCase(), b = (short || '').trim().toLowerCase(); return b.length >= 3 && a.startsWith(`${b}:`) }
	// So is a button of the same size whose name goes on after its visible text and a space (label in name, WCAG
	// 2.5.3: "Deelnemen aan Overleg Havenpark" on a button that shows Deelnemen).
	const sameSize = (x, y) => Math.abs(x.rect.w - y.rect.w) <= 8 && Math.abs(x.rect.h - y.rect.h) <= 4
	const extended = (long, short) => { const a = (long || '').trim().toLowerCase(), b = (short || '').trim().toLowerCase(); return b.length >= 3 && a.startsWith(`${b} `) }
	// Of several candidates, the nearest, decided over all of them at once: a list's per-row action names its row on
	// one side only ("Acties voor Logo Lindt.png" against Nextcloud's plain "Acties"), so the first in reading order is
	// another row's button, and a board button taken first ("Acties voor de selectie") must not take a row's.
	const dist = (x, b) => Math.abs(x.rect.x - b.rect.x) + Math.abs(x.rect.y - b.rect.y)
	// A name that repeats three times or more on one side is a list's per-row action: it only stands for a button in
	// the same row, never for the selection head's menu above the rows or a tile further down a grid.
	const copies = (side, label) => side.filter((e) => norm(e.label) === norm(label)).length
	const sameRow = (x, b) => Math.abs(x.rect.y - b.rect.y) <= Math.max(x.rect.h, b.rect.h)
	const perRow = (x, b) => copies(L, x.label) >= 3 || copies(B, b.label) >= 3
	const namedCand = []
	for (const b of B) {
		if (usedB.has(b) || !norm(b.label)) continue
		for (const x of L) {
			if (!usedL.has(x) && (!perRow(x, b) || sameRow(x, b)) && EGROUP[x.kind] === EGROUP[b.kind] && norm(x.inControl || '') === norm(b.inControl || '') && (named(x.label, b.label) || named(b.label, x.label) || (x.kind === 'button' && b.kind === 'button' && sameSize(x, b) && (extended(x.label, b.label) || extended(b.label, x.label))))) namedCand.push({ b, l: x, d: dist(x, b) })
		}
	}
	for (const { b, l } of namedCand.sort((p, q) => p.d - q.d)) {
		if (usedB.has(b) || usedL.has(l)) continue
		usedB.add(b); usedL.add(l); pairs.push({ board: b, live: l, by: 'label' })
	}
	// An avatar shows a person's initials ("SV") and one side may name it by the person ("Sanne Verhoeven", its
	// accessible name): one round badge or pill, whichever kind and label each side reports. Of several candidates, the
	// nearest.
	const avatar = (e) => (e.kind === 'badge' || e.kind === 'pill') && e.rect && Math.abs(e.rect.w - e.rect.h) <= 2 && e.rect.h >= 16 && e.rect.h <= 64
	for (const b of B) {
		if (usedB.has(b) || !avatar(b)) continue
		const near = (x) => Math.abs(x.rect.x - b.rect.x) + Math.abs(x.rect.y - b.rect.y)
		const l = L.filter((x) => !usedL.has(x) && avatar(x) && (initialsOf(b.label, x.label) || initialsOf(x.label, b.label))).sort((x, y) => near(x) - near(y))[0]
		if (l) { usedB.add(b); usedL.add(l); pairs.push({ board: b, live: l, by: 'initials' }) }
	}
	// A filter chip reads "<field>: <value>" ("Deadline: 1 tot en met 31 oktober", its remove button "Filter
	// verwijderen: Deadline: ..."). The value follows the data or the day, so two chips on the same field are one chip.
	const field = (e) => { const s = (e.label || '').trim().toLowerCase(), i = s.lastIndexOf(': '); return e.kind === 'pill' && i >= 2 && s.length > i + 2 ? `${norm(e.inControl || '')}|${norm(s.slice(0, i))}` : null }
	for (const b of B) {
		const k = usedB.has(b) ? null : field(b)
		if (!k) continue
		const near = (x) => Math.abs(x.rect.x - b.rect.x) + Math.abs(x.rect.y - b.rect.y)
		const l = L.filter((x) => !usedL.has(x) && field(x) === k).sort((x, y) => near(x) - near(y))[0]
		if (l) { usedB.add(b); usedL.add(l); pairs.push({ board: b, live: l, by: 'field' }) }
	}
	// A nav entry or a list action drawn as a button on one side and as a list row (a link in an li) on the other is one
	// element: the same label in a control or a row pairs across the two.
	const navKind = (e) => EGROUP[e.kind] === 'ctl' || e.kind === 'row'
	const rest = (key) => (e) => `${e.inControl === 'record card' ? '' : norm(e.inControl || '')}|${norm(e.label)}` === key
	for (const b of B) {
		if (usedB.has(b) || !norm(b.label) || !navKind(b)) continue
		const k = `${b.inControl === 'record card' ? '' : norm(b.inControl || '')}|${norm(b.label)}`
		const l = L.find((x) => !usedL.has(x) && navKind(x) && (EGROUP[x.kind] === 'ctl') !== (EGROUP[b.kind] === 'ctl') && rest(k)(x))
		if (l) { usedB.add(b); usedL.add(l); pairs.push({ board: b, live: l, by: 'label' }) }
	}
	// Page links pair in order inside the pager; how many pages there are follows the data, so the rest is neither
	// missing nor extra.
	const pagerOf = (list, used) => list.filter((e) => e.inControl === 'pager' && !used.has(e)).sort((a, b) => a.rect.x - b.rect.x)
	const pb = pagerOf(B, usedB), pl = pagerOf(L, usedL)
	pb.forEach((b, i) => { if (pl[i]) pairs.push({ board: b, live: pl[i], by: 'pager' }) })
	pb.forEach((e) => usedB.add(e)); pl.forEach((e) => usedL.add(e))
	// A style that repeats three or more times on the page (one action button per list row, one tag per record) is a
	// list's element: its copies form one group page-wide, however the rows nest their containers.
	const groups = (list, used) => {
		const freq = new Map()
		for (const e of list) freq.set(styleKey(e), (freq.get(styleKey(e)) || 0) + 1)
		const g = new Map()
		// An element below the captured frame pairs by its label only: by place it would meet whatever of another card
		// sits there (a history row and an initials tile), and unpaired it is neither missing nor extra.
		for (const e of list) { if (used.has(e) || e.belowFrame) continue; const k = freq.get(styleKey(e)) >= 3 ? `*|${styleKey(e)}` : `${e.container}|${styleKey(e)}`; if (!g.has(k)) g.set(k, []); g.get(k).push(e) }
		return [...g.values()].map((m) => ({ rep: m.sort((a, b) => a.rect.y - b.rect.y || a.rect.x - b.rect.x)[0], count: m.length, members: m }))
	}
	const gb = groups(B, usedB), gl = groups(L, usedL)
	const cand = []
	for (const b of gb) {
		for (const l of gl) {
			if (EGROUP[b.rep.kind] !== EGROUP[l.rep.kind] || !sameRole(b.rep, l.rep) || rowsApart(b, l)) continue
			// A list row in one card does not stand for a row in another card ("Afspraken" against "Wat hierna komt").
			if (b.rep.kind === 'row' && l.rep.kind === 'row' && b.rep.inCard && l.rep.inCard && titleSimilarity(b.rep.inCard, l.rep.inCard) < 0.8) continue
			// Two lone elements with different labels are two different controls, not one control restyled.
			const cost = Math.abs(b.rep.rect.x - l.rep.rect.x) / 1440 + 0.5 * Math.abs(b.rep.rect.y - l.rep.rect.y) / H + (b.rep.kind === l.rep.kind ? 0 : 0.05)
			// An icon-only control shows no label: its name is for assistive tech ("Open AI chat", "AI-chat openen"), so two
			// icon-only controls in the same place are one control, whatever each side names it.
			const iconOnly = (e) => e.props && e.props.text === false && e.props.icon
			const samePlace = iconOnly(b.rep) && iconOnly(l.rep) && b.count === 1 && l.count === 1 && cost <= 0.02
			if (!samePlace && b.count === 1 && l.count === 1 && norm(b.rep.label) && norm(l.rep.label) && norm(b.rep.label) !== norm(l.rep.label)) continue
			// Nor do two buttons with different labels, unless both are a list's per-row action (three or more copies).
			if (!samePlace && b.rep.kind === 'button' && l.rep.kind === 'button' && Math.min(b.count, l.count) < 3 && norm(b.rep.label) && norm(l.rep.label) && norm(b.rep.label) !== norm(l.rep.label)) continue
			if (cost <= 0.12) cand.push({ b, l, cost })
		}
	}
	cand.sort((x, y) => x.cost - y.cost)
	const ub = new Set(), ul = new Set()
	for (const { b, l } of cand) {
		if (ub.has(b) || ul.has(l)) continue
		ub.add(b); ul.add(l)
		pairs.push({ board: b.rep, live: l.rep, by: b.count > 1 || l.count > 1 ? `group ${b.count}/${l.count}` : 'position' })
	}
	return {
		pairs,
		missing: gb.filter((g) => !ub.has(g)).map((g) => ({ ...g.rep, count: g.count, repeated: isRepeated(g.rep, g.count) })),
		extra: gl.filter((g) => !ul.has(g)).map((g) => ({ ...g.rep, count: g.count, repeated: isRepeated(g.rep, g.count) })),
	}
}

export function compareElement (b, l, by = 'label') {
	// A status tag paired by group, not by label or field, takes its colour from its value (Aanwezig green, Afwezig amber):
	// compare its shape, size and type, not its colours.
	const semantic = by !== 'label' && by !== 'field' && by !== 'initials' && (b.kind === 'pill' || b.kind === 'badge') && (l.kind === 'pill' || l.kind === 'badge')
	const rows = []
	const add = (prop, vb, vl, flag) => rows.push({ prop, board: vb, live: vl, delta: typeof vb === 'number' && typeof vl === 'number' ? Math.round((vl - vb) * 10) / 10 : null, flag })
	const pb = b.props, pl = l.props
	// Pill and button differ only by radius and height, which the rows below compare: the kind does not count twice. A
	// button and a list row with the same label (a nav entry as a button or as a link in an li) are one entry too.
	// An avatar paired by its initials is round on both sides: badge or pill is how each side classed it, not a shape.
	const shapeOnly = by === 'initials' || (b.kind === 'pill' && l.kind === 'button') || (b.kind === 'button' && l.kind === 'pill') || (b.kind === 'row' && l.kind === 'button') || (b.kind === 'button' && l.kind === 'row')
	if (b.kind !== l.kind) add('kind', b.kind, l.kind, shapeOnly ? null : (b.kind === 'pill') !== (l.kind === 'pill') ? 'shape' : 'style')
	// An icon-only button shows no text: its font, text colour and inline padding (often browser defaults) do not show.
	const iconOnly = (e) => e.props.text === false || (e.props.text === undefined && Math.abs(e.props.fontSize - 13.3333) < 0.01 && e.props.paddingLeft === 6)
	const textless = iconOnly(b) || iconOnly(l)
	// A native control draws its own glyph (a radio's circle, a select's arrow outside its padding): its border and
	// inline padding are not what people see against a library's drawn control.
	const native = pb.native || pl.native
	// Where the text starts is what people see: a left padding is how one side places it (a timeline row pads 48px and
	// draws its dot as a ::before, a board sets the dot as a flex item beside an unpadded text cell). The same start
	// within 2px leaves the padding reported, not flagged.
	const sameStart = typeof pb.textInsetLeft === 'number' && typeof pl.textInsetLeft === 'number' && Math.abs(pb.textInsetLeft - pl.textInsetLeft) <= THRESHOLDS.spacing
	for (const k of ['h', 'borderRadius', 'paddingLeft', 'paddingRight', 'gapNext']) {
		if (textless && (k === 'paddingLeft' || k === 'paddingRight')) continue
		if (native && (k === 'paddingRight' || k === 'borderRadius')) continue
		if (pb[k] === null || pl[k] === null || pb[k] === undefined || pl[k] === undefined) continue
		// A label paired by order (different text) changes the width, never the paddings, radius or height.
		add(k, pb[k], pl[k], Math.abs(pl[k] - pb[k]) > THRESHOLDS.spacing && !(k === 'paddingLeft' && sameStart) ? (k === 'borderRadius' ? 'shape' : 'spacing') : null)
	}
	if (!native || b.kind !== 'toggle') add('border', pb.border, pl.border, (pb.border > 0) !== (pl.border > 0) ? `border ${pb.border > 0 ? 'absent' : 'extra'} on live` : Math.abs(pl.border - pb.border) > 0.5 ? 'border' : null)
	if (pb.border > 0 && pl.border > 0) add('borderColor', pb.borderColor, pl.borderColor, colourDiff(pb.borderColor, pl.borderColor, THRESHOLDS.color) ? 'color' : null)
	// A second line of another colour inside a field's frame (an input's own primary line inside the select's dark ring).
	if (typeof pb.innerBorder === 'number' && typeof pl.innerBorder === 'number') {
		add('innerBorder', pb.innerBorder, pl.innerBorder, (pb.innerBorder > 0) !== (pl.innerBorder > 0) ? `border ${pb.innerBorder > 0 ? 'absent' : 'extra'} on live` : null)
		if (pb.innerBorder > 0 && pl.innerBorder > 0) add('innerBorderColor', pb.innerBorderColor, pl.innerBorderColor, colourDiff(pb.innerBorderColor, pl.innerBorderColor, THRESHOLDS.color) ? 'color' : null)
	}
	add('background', pb.background, pl.background, !semantic && !pb.native && !pl.native && colourDiff(pb.background, pl.background, THRESHOLDS.background) ? 'color' : null)
	// The filled ground of a toggle's option (the chosen row of a radio list).
	if (pb.optionGround || pl.optionGround) add('optionGround', pb.optionGround || null, pl.optionGround || null, !pb.optionGround || !pl.optionGround ? `option ground ${pb.optionGround ? 'absent' : 'extra'} on live` : colourDiff(pb.optionGround, pl.optionGround, THRESHOLDS.background) ? 'color' : null)
	if (!textless) {
		add('color', pb.color, pl.color, !semantic && colourDiff(pb.color, pl.color, THRESHOLDS.color) ? 'color' : null)
		add('fontSize', pb.fontSize, pl.fontSize, Math.abs(pl.fontSize - pb.fontSize) > THRESHOLDS.font ? 'font' : null)
		add('fontWeight', pb.fontWeight, pl.fontWeight, Math.abs(pl.fontWeight - pb.fontWeight) >= THRESHOLDS.weight ? 'weight' : null)
	}
	// A native control draws its own glyph (a checkbox's tick, a date input's picker): no icon element on that side says
	// nothing.
	if (!native) add('icon', pb.icon, pl.icon, pb.icon !== pl.icon ? `icon ${pb.icon ? 'absent' : 'extra'} on live` : null)
	add('badge', pb.badge, pl.badge, pb.badge !== pl.badge ? `badge ${pb.badge ? 'absent' : 'extra'} on live` : null)
	return rows
}
function colourDiff (a, b, t) {
	const ca = rgba(a), cb = rgba(b)
	if (!ca || !cb) return false
	if (ca[3] < 0.05 && cb[3] < 0.05) return false
	return Math.max(...[0, 1, 2].map((i) => Math.abs(ca[i] - cb[i]))) > t || Math.abs(ca[3] - cb[3]) > 0.15
}

// Element rows from a stored element pair: the property rules again, plus the stored pixel signal when no rule fired.
export function elementRows (e) {
	const rows = compareElement(e.board, e.live, e.matchedBy)
	const px = (e.rows || []).find((x) => x.prop === 'pixels')
	if (px && !rows.some((x) => x.flag)) rows.push(px)
	return rows
}

// An element that lives in a repeated structure (a list row, a record card, a run of same-style siblings) comes and
// goes with the data; when it has no counterpart it is reported as data-dependent, not as missing or extra chrome.
export function isRepeated (e, count = e.count || 1) {
	// A count badge nested in a control ("2" next to a group name) is a data value as well.
	return !!(e.repeated || count >= 2 || e.inControl === 'record card' || e.kind === 'row' || e.inRow || (e.inControl && /^\d+$/.test((e.label || '').trim())))
}

// A card's structure with repeated blocks folded (a list of rows inside a card), so row counts do not count.
export function foldStructure (s) {
	if (!s) return s
	let t = s.split(' / ')
	for (let changed = true; changed;) {
		changed = false
		for (let n = 1; n <= 4 && !changed; n++) {
			for (let i = 0; i + 2 * n <= t.length; i++) {
				if (t.slice(i, i + n).join('|') === t.slice(i + n, i + 2 * n).join('|')) { t.splice(i + n, n); changed = true; break }
			}
		}
	}
	return t.join(' / ')
}

// Stored runs keep only one representative per unpaired group, without its styling. A kind and height that repeat
// five or more times among a side's unpaired elements mark a list's elements (one per row) as data-dependent.
export function markListElements (r) {
	for (const key of ['missingElements', 'extraElements']) {
		const list = r[key] || []
		const freq = new Map()
		const k = (e) => `${e.kind}|${Math.round(e.rect.h)}`
		for (const e of list) freq.set(k(e), (freq.get(k(e)) || 0) + 1)
		for (const e of list) if (freq.get(k(e)) >= 5) e.repeated = true
	}
	return r
}

/**
 * Pairs a card left unpaired on one side with an element left unpaired on the other when they are one thing drawn as
 * two kinds: a link the board draws as a card and live renders as a button-like link or a list row, or the reverse
 * (the footer's "Contact en openingstijden", a "Nieuw verzoek" tile). The card's title must be the element's label,
 * and the two boxes must agree: tops within 24px, heights within 24px, and the boxes share at least half of the
 * narrower one's width. Fields and toggles never pair with a card. The pairs move from the missing and extra lists to
 * `crossKind`, where the verdict still places and sizes them as it does every pair. Idempotent.
 *
 * @param {object} r A stored report.
 * @return {object} The same report.
 */
export function pairAcrossKinds (r) {
	const kinds = new Set(['button', 'pill', 'badge', 'row'])
	const agree = (a, b) => {
		const overlap = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)
		return Math.abs(a.y - b.y) <= 24 && Math.abs(a.h - b.h) <= 24 && overlap >= 0.5 * Math.min(a.w, b.w)
	}
	const cross = r.crossKind || []
	for (const [cards, elements, cardSide] of [['missingOnLive', 'extraElements', 'board'], ['extraOnLive', 'missingElements', 'live']]) {
		for (const c of [...(r[cards] || [])]) {
			if (c.role !== 'card' || !norm(c.title)) continue
			const e = (r[elements] || []).find((x) => kinds.has(x.kind) && norm(x.label) === norm(c.title) && agree(c.rect, x.rect))
			if (!e) continue
			r[cards] = r[cards].filter((x) => x !== c)
			r[elements] = r[elements].filter((x) => x !== e)
			const card = { kind: 'card', label: c.title, rect: c.rect }
			cross.push(cardSide === 'board' ? { board: card, live: e } : { board: e, live: card })
		}
	}
	if (cross.length) r.crossKind = cross
	return r
}

/**
 * Where a pair sits against its board position, as verdict reasons ("x +6", "y -10"), past `limit` px.
 *
 * A page component is placed from the content origin of its side. A dialog is placed in the viewport, by its x only:
 * the boards put a dialog's top anywhere from 88 to 120 px and Nextcloud fixes it, so its vertical position does not
 * count. What sits inside a dialog (a dialog card, a toolbar, the listbox of its select) is placed from that dialog's
 * top, so it still counts within the dialog.
 *
 * @param {{board: object, live: object}} c The pair.
 * @param {{x: number, y: number}} ob The board's content origin.
 * @param {{x: number, y: number}} ol The live content origin.
 * @param {{board: object, live: object}|null} dialog The paired dialog, if one is open.
 * @param {number} [limit] The tolerance in px.
 * @return {Array<string>} The reasons, empty when the pair sits within the tolerance.
 */
export function positionReasons(c, ob, ol, dialog, limit = 4) {
	const reasons = []
	const r1 = (v) => Math.round(v * 10) / 10
	const push = (axis, d) => { if (Math.abs(d) > limit) reasons.push(`${axis} ${d > 0 ? '+' : ''}${d}`) }
	const role = c.role || c.board.role
	if (role === 'page' || role === 'pageHeader') return reasons
	if (role === 'dialog') {
		push('x', r1(c.live.rect.x - c.board.rect.x))
		return reasons
	}
	// What starts inside the open dialog on both sides (a toolbar, the listbox its select appends to the body) is placed
	// as a dialog-card is.
	const inside = (r, d) => r.x >= d.x - 2 && r.x <= d.x + d.w + 2 && r.y >= d.y - 2 && r.y <= d.y + d.h + 2
	if (role === 'dialog-card' || (dialog && inside(c.board.rect, dialog.board.rect) && inside(c.live.rect, dialog.live.rect))) {
		push('x', r1(c.live.rect.x - c.board.rect.x))
		if (dialog) push('y', r1((c.live.rect.y - dialog.live.rect.y) - (c.board.rect.y - dialog.board.rect.y)))
		return reasons
	}
	push('x', r1((c.live.rect.x - ol.x) - (c.board.rect.x - ob.x)))
	push('y', r1((c.live.rect.y - ol.y) - (c.board.rect.y - ob.y)))
	return reasons
}
