/* global parseColour */
/* exported __compdiffChromeParts */
// The parts of the app chrome, for a board that draws the chrome itself (compdiff --chrome): the top bar, the app
// navigation and the app menu. A chrome bar is not a card with a title: it is a row of small parts (a logo, an app
// label, pinned app links, a search field, a create button, icon buttons with a count, an avatar with a name and a
// role), and a navigation is a column of items with an active state, section captions and counts. Each part is found
// by its role in the page (a landmark, a link, a button, a round picture, a heading), never by an app's class name or a
// set's colours, so the same detection measures every --ds.
//
// Each part comes out as a component { role: 'chrome', part, title, label, rect, props }. `part` is where it sits and
// what it is ("header: search", "nav: item", "appmenu: tile"); `label` is its text, when it has one, so that items of
// one kind pair by label first (compare.mjs pairChrome).
//
// Runs in the page, before extract.js, which calls window.__compdiffChromeParts() when window.__compdiffChrome is set.
function __compdiffChromeParts() {
	const VW = window.innerWidth, VH = window.innerHeight
	const CLEAR = 'rgba(0, 0, 0, 0)'
	const round = (n) => Math.round(n * 10) / 10
	const px = (v) => parseFloat(v) || 0
	const visible = (el) => {
		if (!el || !el.getBoundingClientRect) return false
		const r = el.getBoundingClientRect()
		if (r.width < 1 || r.height < 1) return false
		const cs = getComputedStyle(el)
		// Chrome is measured as drawn: a part that assistive tech skips (an aria-hidden user chip drawn over the accessible
		// menu button) is still what people see. Only a fully transparent ancestor hides it.
		for (let e = el; e && e !== document.body; e = e.parentElement) if (Number(getComputedStyle(e).opacity) <= 0.05) return false
		return cs.visibility !== 'hidden' && cs.display !== 'none'
	}
	// Drawn, whether or not assistive tech reads it: a colour band or a rule is aria-hidden decoration, still seen.
	const shown = (el) => { const r = el.getBoundingClientRect(); const cs = getComputedStyle(el); return r.width >= 1 && r.height >= 1 && cs.visibility !== 'hidden' && cs.display !== 'none' && Number(cs.opacity) > 0.05 }
	const opaque = (c) => { const p = parseColour(c); return !!p && p[3] > 0.05 }
	const bgBehind = (el) => {
		for (let e = el; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (opaque(c)) return c }
		return 'rgb(255, 255, 255)'
	}
	const text = (el) => (el ? (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim() : '')
	const box = (el) => el.getBoundingClientRect()
	// Laid out but covered: another layer is painted over it (a navigation footer drawn over the last items). Probed at
	// three points across its middle; covered when, at most of them, a layer above the part (neither inside it nor around
	// it) paints a solid ground. A see-through layer (a click catcher, a tour's dimming scrim) hides nothing. A point
	// outside the window says nothing either way.
	const solid = (c) => { const p = parseColour(c); return !!p && p[3] >= 0.9 }
	const covered = (el) => {
		const r = box(el)
		const pts = [0.5, 0.2, 0.8].map((f) => [r.left + r.width * f, r.top + r.height / 2]).filter(([x, y]) => x >= 0 && y >= 0 && x < VW && y < VH)
		if (!pts.length) return false
		// A layer paints over the part when it draws a solid ground of its own and is not faded out (a transparent menu
		// button laid over a drawn user chip paints nothing).
		// A modal dialog hit outside its own box was hit through its ::backdrop (the browser hit-tests the backdrop as the
		// dialog): the backdrop's ground counts there, not the dialog's, so an open menu's dimming scrim hides nothing.
		const paintsOver = (e, x, y) => {
			const q = box(e)
			const through = !(x >= q.left && x < q.right && y >= q.top && y < q.bottom)
			const cs = getComputedStyle(e, through ? '::backdrop' : null)
			if (!(solid(cs.backgroundColor) || cs.backgroundImage.startsWith('url('))) return false
			for (let a = e; a; a = a.parentElement) if (Number(getComputedStyle(a).opacity) <= 0.05) return false
			return true
		}
		const hidden = pts.filter(([x, y]) => {
			for (const e of document.elementsFromPoint(x, y)) {
				if (el.contains(e) || e.contains(el)) return false
				if (paintsOver(e, x, y)) return true
			}
			return false
		})
		return hidden.length * 2 > pts.length
	}
	// What an element draws in its ::before and ::after (a divider, a count on the bell): each drawn pseudo-element with
	// its box in the page and its text. getComputedStyle gives a pseudo-element's size and offsets but no box, so the box
	// is placed as CSS lays it out: absolutely from its offsets (plus a translate), or in the flow at the start (::before)
	// or end (::after) of its element's content, centred across the line.
	const pseudos = (el) => {
		const out = []
		const q = box(el), cs = getComputedStyle(el)
		for (const which of ['::before', '::after']) {
			const ps = getComputedStyle(el, which)
			if (!ps.content || ps.content === 'none' || ps.content === 'normal' || ps.display === 'none' || ps.visibility === 'hidden' || Number(ps.opacity) <= 0.05) continue
			let w = px(ps.width), h = px(ps.height)
			if (!w) w = Math.max(px(ps.minWidth), px(ps.paddingLeft) + px(ps.paddingRight))
			if (!h) h = Math.max(px(ps.minHeight), px(ps.lineHeight))
			if (w < 1 || h < 1) continue
			let x, y
			const bl = px(cs.borderLeftWidth), bt = px(cs.borderTopWidth)
			if (ps.position === 'absolute' || ps.position === 'fixed') {
				const base = ps.position === 'fixed' ? { left: 0, top: 0, right: VW, bottom: VH } : { left: q.left + bl, top: q.top + bt, right: q.right - px(cs.borderRightWidth), bottom: q.bottom - px(cs.borderBottomWidth) }
				x = ps.left !== 'auto' ? base.left + px(ps.left) : ps.right !== 'auto' ? base.right - px(ps.right) - w : base.left
				y = ps.top !== 'auto' ? base.top + px(ps.top) : ps.bottom !== 'auto' ? base.bottom - px(ps.bottom) - h : base.top
				const t = (ps.transform || '').match(/^matrix\(([^)]*)\)$/)
				if (t) { const m = t[1].split(',').map(Number); x += m[4] || 0; y += m[5] || 0 }
			} else {
				x = which === '::before' ? q.left + bl + px(cs.paddingLeft) + px(ps.marginLeft) : q.right - px(cs.borderRightWidth) - px(cs.paddingRight) - px(ps.marginRight) - w
				y = q.top + (q.height - h) / 2
			}
			// The text it draws: a string, or the attribute an attr() reads.
			const c = ps.content
			const a = c.match(/^attr\(([\w-]+)\)$/)
			const label = a ? el.getAttribute(a[1]) || '' : (c.match(/^"(.*)"$/) || [null, ''])[1]
			out.push({ el, which, ps, text: label.trim(), rect: { left: x, top: y, width: w, height: h, right: x + w, bottom: y + h } })
		}
		return out
	}
	const rect = (el) => { const r = box(el); return { x: round(r.x), y: round(r.y), w: round(r.width), h: round(r.height) } }
	// The first visible text run in an element, at its own element: what a reader sees as the label's type.
	// Text for screen readers only, clipped to a 1px box (" (opent in een nieuw tabblad)" inside a link's name): no
	// one sees it, so it is never a part's label or description.
	const visuallyHidden = (el) => {
		for (let e = el, i = 0; e && i < 3; e = e.parentElement, i++) {
			const cs = getComputedStyle(e), r = box(e)
			if (/^rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)$/.test(cs.clip) || /inset\(50%\)/.test(cs.clipPath)) return true
			if (r.width <= 1 && r.height <= 1 && cs.overflow === 'hidden') return true
		}
		return false
	}
	const textLeaves = (root) => {
		const out = []
		const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
		for (let n = w.nextNode(); n; n = w.nextNode()) {
			if (!n.textContent.trim() || !n.parentElement || !visible(n.parentElement) || visuallyHidden(n.parentElement)) continue
			const range = document.createRange(); range.selectNodeContents(n)
			const q = [...range.getClientRects()].find((x) => x.width >= 1)
			if (!q || q.right < 0 || q.left > VW) continue
			out.push({ el: n.parentElement, x: q.left, y: q.top, r: q.right, b: q.bottom, text: n.textContent.trim() })
		}
		return out
	}
	const font = (el) => {
		if (!el) return null
		const cs = getComputedStyle(el)
		return { fontSize: px(cs.fontSize), fontWeight: Number(cs.fontWeight), color: cs.color, textTransform: cs.textTransform, letterSpacing: cs.letterSpacing === 'normal' ? 0 : px(cs.letterSpacing) }
	}
	// Whether an svg glyph is drawn in outline (thin lines: a stroked icon set, Material's -outline glyphs) or filled
	// (solid shapes). Its painted area is sampled on a 48 x 48 grid over the viewBox; the widest run of ink, as a share
	// of the viewBox, is the line thickness. Outline glyphs stay at or below a sixth of the box (folder-outline 0.17,
	// a 1.6px stroked set 0.08 to 0.13); filled ones reach a fifth or more (calendar 0.21, folder 0.58).
	const glyphStyle = (svg) => {
		const shapes = [...svg.querySelectorAll('path, circle, rect, polygon, ellipse, line, polyline')].filter((e) => typeof e.isPointInFill === 'function')
		if (!shapes.length || typeof svg.createSVGPoint !== 'function') return null
		const vb = svg.viewBox && svg.viewBox.baseVal && svg.viewBox.baseVal.width ? svg.viewBox.baseVal : { x: 0, y: 0, width: box(svg).width, height: box(svg).height }
		if (!vb.width || !vb.height) return null
		const paint = shapes.map((e) => { const cs = getComputedStyle(e); return { e, fill: cs.fill !== 'none', stroke: cs.stroke !== 'none' && px(cs.strokeWidth) > 0 } })
		const N = 48, pt = svg.createSVGPoint(), g = []
		for (let j = 0; j < N; j++) {
			const row = []
			for (let i = 0; i < N; i++) {
				pt.x = vb.x + (i + 0.5) * vb.width / N; pt.y = vb.y + (j + 0.5) * vb.height / N
				row.push(paint.some((s) => (s.fill && s.e.isPointInFill(pt)) || (s.stroke && s.e.isPointInStroke(pt))) ? 1e9 : 0)
			}
			g.push(row)
		}
		// Distance to the nearest unpainted cell (two passes); twice the largest is the thickest line.
		const at = (j, i) => (j < 0 || i < 0 || j >= N || i >= N ? 0 : g[j][i])
		for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (g[j][i]) g[j][i] = Math.min(g[j][i], at(j - 1, i) + 1, at(j, i - 1) + 1, at(j - 1, i - 1) + 1, at(j - 1, i + 1) + 1)
		let d = 0
		for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) if (g[j][i]) { g[j][i] = Math.min(g[j][i], at(j + 1, i) + 1, at(j, i + 1) + 1, at(j + 1, i + 1) + 1, at(j + 1, i - 1) + 1); d = Math.max(d, g[j][i]) }
		if (!d) return null
		return 2 * d / N > 0.19 ? 'filled' : 'outline'
	}
	// The colour of an icon: an svg's fill or stroke when it paints one, else the colour it inherits (currentColor).
	const iconOf = (root) => {
		// An svg, an img, an icon class, or a box painted from an image or through a mask (an app tile's round icon).
		const painted = (e) => { const cs = getComputedStyle(e), ps = getComputedStyle(e, '::before'); return cs.backgroundImage.startsWith('url(') || (cs.maskImage || cs.webkitMaskImage || 'none') !== 'none' || (ps.content !== 'none' && (ps.backgroundImage.startsWith('url(') || (ps.maskImage || ps.webkitMaskImage || 'none') !== 'none')) }
		const cands = [...root.querySelectorAll('*')].filter((e) => (e.matches('svg, img, [class*=icon]') || painted(e)) && visible(e) && box(e).width >= 8 && box(e).width <= 64 && box(e).height >= 8 && !e.textContent.trim())
		// The glyph itself, not a wrapper sized to the button around it (a 36px icon slot around a 20px svg).
		const ic = cands.find((e) => !cands.some((o) => o !== e && e.contains(o) && !e.matches('svg'))) || null
		if (!ic) return null
		const r = box(ic)
		let color = null
		const ics = getComputedStyle(ic)
		// A masked glyph is drawn in its ground colour; a box around an svg takes the svg's colour.
		const svg = ic.tagName.toLowerCase() === 'svg' ? ic : ic.querySelector('svg')
		if ((ics.maskImage || ics.webkitMaskImage || 'none') !== 'none' && opaque(ics.backgroundColor)) color = ics.backgroundColor
		else if (svg && visible(svg)) {
			const shape = svg.querySelector('path, circle, rect, polygon, use') || svg
			const scs = getComputedStyle(shape)
			color = scs.fill && scs.fill !== 'none' && opaque(scs.fill) ? scs.fill : scs.stroke && scs.stroke !== 'none' && opaque(scs.stroke) ? scs.stroke : getComputedStyle(svg).color
		}
		// A glyph painted into a larger box (a 44px slot drawing a 28px image or mask) is the size it is painted at.
		const style = svg && visible(svg) ? glyphStyle(svg) : null
		const drawnAt = [ics.backgroundSize, ics.maskSize || ics.webkitMaskSize].map((v) => (v || '').match(/^([0-9.]+)px/)).find(Boolean)
		const iw = drawnAt && !ic.matches('svg, img') ? Math.min(px(drawnAt[1]), r.width) : r.width
		// A ground whose glyph is its ::before (a 44px tile ground drawing a 26px masked glyph through a pseudo-element):
		// the glyph is the pseudo-element's size, at the pseudo-element's top, in the colour it is painted in.
		const own = ics.backgroundImage.startsWith('url(') || (ics.maskImage || ics.webkitMaskImage || 'none') !== 'none'
		if (!own && !ic.matches('svg, img') && !(svg && visible(svg))) {
			const g = pseudos(ic).find((s) => s.which === '::before' && (s.ps.backgroundImage.startsWith('url(') || (s.ps.maskImage || s.ps.webkitMaskImage || 'none') !== 'none') && s.rect.width < r.width)
			if (g) {
				const gc = (g.ps.maskImage || g.ps.webkitMaskImage || 'none') !== 'none' && opaque(g.ps.backgroundColor) ? g.ps.backgroundColor : color
				return { el: ic, w: round(g.rect.width), h: round(g.rect.height), top: g.rect.top, color: gc, style }
			}
		}
		return { el: ic, w: round(iw), h: round(drawnAt && !ic.matches('svg, img') ? Math.min(px(drawnAt[1]), r.height) : r.height), color, style }
	}
	// A count or status drawn on a small rounded ground inside a control: the bell's "3", a nav item's "42". Its text is
	// measured too: a bell that shows 5 where the board shows 3 is a different badge, not the same one.
	const badgeOf = (root) => {
		const b = [...root.querySelectorAll('*')].find((e) => {
			if (!visible(e) || !/^\s*[0-9]+\+?\s*$/.test(e.textContent) || e.children.length > 1) return false
			const cs = getComputedStyle(e), r = box(e)
			return opaque(cs.backgroundColor) && cs.backgroundColor !== bgBehind(e.parentElement) && r.height <= 28 && r.width <= 48
		})
		if (!b) {
			// A count drawn by CSS on the control or inside it (content: attr(data-count) on the bell's ::after).
			const p = [root, ...root.querySelectorAll('*')].filter((e) => visible(e)).flatMap(pseudos)
				.find((s) => /^[0-9]+\+?$/.test(s.text) && opaque(s.ps.backgroundColor) && s.rect.height <= 28 && s.rect.width <= 48)
			if (!p) return null
			return { el: null, props: { text: p.text, h: round(p.rect.height), minWidth: round(p.rect.width), borderRadius: Math.min(px(p.ps.borderTopLeftRadius), p.rect.height / 2), background: p.ps.backgroundColor, color: p.ps.color, fontSize: px(p.ps.fontSize), fontWeight: Number(p.ps.fontWeight) } }
		}
		const cs = getComputedStyle(b), r = box(b)
		return { el: b, props: { text: b.textContent.trim(), h: round(r.height), minWidth: round(r.width), borderRadius: Math.min(px(cs.borderTopLeftRadius), r.height / 2), background: cs.backgroundColor, color: cs.color, fontSize: px(cs.fontSize), fontWeight: Number(cs.fontWeight) } }
	}
	// What a control shows on top of its icon: a count, a dot (something new, no number), or nothing.
	const markOf = (root) => {
		if (badgeOf(root)) return 'count'
		const dot = [...root.querySelectorAll('*')].find((e) => { if (!shown(e) || e.textContent.trim()) return false; const q = box(e), cs = getComputedStyle(e); return q.width >= 4 && q.width <= 14 && Math.abs(q.width - q.height) <= 1 && opaque(cs.backgroundColor) && cs.backgroundColor !== bgBehind(e.parentElement) })
		if (dot) return 'dot'
		// A dot drawn by CSS (the bell's ::after while something is unread).
		const pdot = [root, ...root.querySelectorAll('*')].filter((e) => shown(e)).flatMap(pseudos).find((s) => !s.text && s.rect.width >= 4 && s.rect.width <= 14 && Math.abs(s.rect.width - s.rect.height) <= 1 && opaque(s.ps.backgroundColor))
		return pdot ? 'dot' : 'absent'
	}
	// Whether an item is the current one: aria-current, aria-selected, or an active class on it or its list item.
	const current = (el) => {
		for (let e = el, i = 0; e && i < 3; e = e.parentElement, i++) {
			const ac = e.getAttribute('aria-current')
			if (ac && ac !== 'false') return true
			if (e.getAttribute('aria-selected') === 'true') return true
			if ([...e.classList].some((c) => /(^|[-_])(active|current|selected)$/.test(c))) return true
		}
		return false
	}
	// The accent that marks an item: a left border, or an inset box shadow on the left.
	const accentOf = (el) => {
		const cs = getComputedStyle(el)
		if (px(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== 'none' && opaque(cs.borderLeftColor) && !(px(cs.borderTopWidth) > 0)) return { width: px(cs.borderLeftWidth), color: cs.borderLeftColor }
		const m = cs.boxShadow && cs.boxShadow.match(/(rgba?\([^)]*\)|color\([^)]*\)|#[0-9a-f]+)\s+(-?[0-9.]+)px\s+(-?[0-9.]+)px\s+(-?[0-9.]+)px(?:\s+(-?[0-9.]+)px)?\s+inset|inset\s+(-?[0-9.]+)px\s+(-?[0-9.]+)px\s+(-?[0-9.]+)px(?:\s+(-?[0-9.]+)px)?\s+(rgba?\([^)]*\)|#[0-9a-f]+)/i)
		if (m) {
			const x = m[2] !== undefined ? +m[2] : +m[6], color = m[1] || m[10]
			if (x > 0 && opaque(color)) return { width: x, color }
		}
		// A child bar pinned to the item's left edge (a 3px coloured strip) is an accent too.
		const r = box(el)
		const bar = [...el.querySelectorAll('*')].find((k) => { const q = box(k), kcs = getComputedStyle(k); return visible(k) && q.width <= 6 && q.height >= r.height * 0.5 && Math.abs(q.left - r.left) <= 2 && opaque(kcs.backgroundColor) })
		if (bar) return { width: round(box(bar).width), color: getComputedStyle(bar).backgroundColor }
		return { width: 0, color: null }
	}
	// The ground a control paints, looking into a child that fills it (a link inside a list item that draws the ground).
	const paintedGround = (el) => {
		for (let e = el, i = 0; e && i < 3; i++) {
			const c = getComputedStyle(e).backgroundColor
			if (opaque(c)) return c
			const r = box(e)
			e = [...e.children].find((k) => { const q = box(k); return Math.abs(q.width - r.width) <= 2 && Math.abs(q.height - r.height) <= 2 })
		}
		return CLEAR
	}
	// The disc or tile behind an icon (an app tile's round icon ground): its size and colour, or none.
	const groundOf = (ic, stop) => {
		if (!ic) return { size: 0, background: CLEAR }
		for (let e = ic.el.matches('svg, img') ? ic.el.parentElement : ic.el; e && e !== stop; e = e.parentElement) {
			const q = box(e), cs = getComputedStyle(e)
			if (q.width > 72) break
			if (opaque(cs.backgroundColor) && q.width >= ic.w && !((cs.maskImage || cs.webkitMaskImage || 'none') !== 'none')) return { size: round(q.width), background: cs.backgroundColor }
		}
		return { size: 0, background: CLEAR }
	}
	const radiusOf = (el) => { const cs = getComputedStyle(el), r = box(el); return round(Math.min(px(cs.borderTopLeftRadius), r.height / 2)) }
	const borderOf = (el) => { const cs = getComputedStyle(el); const w = px(cs.borderTopWidth); return w > 0 && cs.borderTopStyle !== 'none' ? { width: w, color: cs.borderTopColor } : { width: 0, color: null } }
	const leafText = (el) => textLeaves(el).filter((t) => !/^\s*[0-9]+\+?\s*$/.test(t.text) || textLeaves(el).length === 1)

	const parts = []
	// A part that something else is painted over is not seen, so it is not measured: the board's part it stands for is
	// then missing on live, which is what people see.
	const add = (part, el, props, label) => { if (!covered(el)) parts.push({ el, role: 'chrome', part, title: label ? `${part} ${label}` : part, label: label || null, rect: rect(el), props }) }

	// ---- The top bar ----------------------------------------------------------------------------------------------
	const bars = [...document.querySelectorAll('header[data-sc-header], #header, body > header, [role=banner], header')]
		.filter((h) => visible(h) && box(h).top <= 8 && box(h).width >= VW * 0.6 && box(h).height <= 140)
	const bar = bars.filter((h) => !bars.some((o) => o !== h && o.contains(h)))[0] || null
	// ---- The app navigation: a tall, narrow column at the left edge ---------------------------------------------
	const navs = [...document.querySelectorAll('#app-navigation-vue, #app-navigation, .app-navigation, nav, aside, [role=navigation]')]
		.filter((n) => visible(n) && (!bar || !bar.contains(n)) && box(n).left <= 8 && box(n).width >= 160 && box(n).width <= 380 && box(n).height >= Math.min(VH, document.body.scrollHeight) * 0.45)
	const nav = navs.filter((n) => !navs.some((o) => o !== n && o.contains(n)))[0] || null
	// ---- The app menu: an open panel of app tiles (links or menu items with an icon and a name, two rows or more) --
	const tileLike = (a) => visible(a) && text(a) && box(a).width >= 64 && box(a).width <= 320 && box(a).height >= 48 && box(a).height <= 220
	const panels = [...document.querySelectorAll('[role=menu], [role=dialog], dialog, [aria-modal=true], [class*=menu], [class*=popover], [class*=launcher]')]
		.filter((p) => visible(p) && (!nav || !nav.contains(p)) && box(p).width >= 280 && box(p).height >= 120)
		.filter((p) => {
			const tiles = [...p.querySelectorAll('a, [role=menuitem], button')].filter(tileLike)
			const rows = new Set(tiles.map((t) => Math.round(box(t).top / 8)))
			return tiles.length >= 4 && rows.size >= 2 && tiles.length > rows.size
		})
	// The panel people see: the innermost framed box (a shadow, a border or a ground of its own) that holds the tiles,
	// not the overlay around it nor the grid inside it.
	const framedBox = (p) => { const cs = getComputedStyle(p); return (cs.boxShadow !== 'none' && !/^rgba\(0, 0, 0, 0\)/.test(cs.boxShadow)) || borderOf(p).width > 0 || (opaque(cs.backgroundColor) && cs.backgroundColor !== bgBehind(p.parentElement)) }
	const framedPanels = panels.filter(framedBox)
	const pool = framedPanels.length ? framedPanels : panels
	const menu = pool.filter((p) => !pool.some((o) => o !== p && p.contains(o)))[0] || null

	if (bar) {
		const br = box(bar)
		const bcs = getComputedStyle(bar)
		// The bar's own line: the tallest child row (a 6px colour band above it is a band of its own).
		const band = [...bar.querySelectorAll('*')].find((e) => shown(e) && box(e).width >= br.width * 0.9 && box(e).height <= 10 && box(e).top <= br.top + 2 && (opaque(getComputedStyle(e).backgroundColor) || getComputedStyle(e).backgroundImage !== 'none'))
		// A colour band drawn by the bar itself: a ::before strip, or a gradient ground behind a top padding.
		let bandBox = band ? { h: box(band).height, gradient: getComputedStyle(band).backgroundImage !== 'none' ? 'gradient' : 'flat', background: opaque(getComputedStyle(band).backgroundColor) ? getComputedStyle(band).backgroundColor : null } : null
		if (!bandBox) {
			for (const w of ['::before', '::after']) {
				const ps = getComputedStyle(bar, w)
				if (ps.content === 'none' || px(ps.height) < 2 || px(ps.height) > 10 || !(ps.backgroundImage !== 'none' || opaque(ps.backgroundColor))) continue
				bandBox = { h: px(ps.height), gradient: ps.backgroundImage !== 'none' ? 'gradient' : 'flat', background: opaque(ps.backgroundColor) ? ps.backgroundColor : null }
				break
			}
		}
		if (!bandBox && px(bcs.paddingTop) >= 2 && px(bcs.paddingTop) <= 10 && /gradient/.test(bcs.backgroundImage)) bandBox = { h: px(bcs.paddingTop), gradient: 'gradient', background: null }
		add('header: bar', bar, { h: round(br.height), background: paintedGround(bar) === CLEAR ? bgBehind(bar) : paintedGround(bar), borderBottom: px(bcs.borderBottomWidth), borderBottomColor: px(bcs.borderBottomWidth) ? bcs.borderBottomColor : null, boxShadow: bcs.boxShadow })
		if (bandBox) parts.push({ el: band || bar, role: 'chrome', part: 'header: band', title: 'header: band', label: null, rect: { x: round(br.left), y: round(br.top), w: round(br.width), h: round(bandBox.h) }, props: { h: round(bandBox.h), gradient: bandBox.gradient, background: bandBox.background } })
		// Where a part sits on the bar's line, from the middle of the bar below its band (or its top padding).
		const lineTop = br.top + px(bcs.borderTopWidth) + px(bcs.paddingTop) + (band ? box(band).height : 0)
		const lineH = br.bottom - px(bcs.borderBottomWidth) - px(bcs.paddingBottom) - lineTop
		const midOf = (top, h) => round(top + h / 2 - lineTop - lineH / 2)
		const mid = (el) => { const q = box(el); return midOf(q.top, q.height) }
		// A part of the bar sits on it: a menu that drops below it (the notifications panel kept in the bar's DOM) is not.
		const onBar = (el) => { const q = box(el); return q.top >= br.top - 1 && q.bottom <= br.bottom + 4 }
		// The logo: the first picture at the left of the bar (an img, an svg, or a box drawn from a background image).
		const pics = [...bar.querySelectorAll('img, svg, div, span, a')].filter((e) => {
			if (!visible(e)) return false
			const q = box(e)
			if (q.left > br.left + br.width * 0.3 || q.width < 20 || q.height < 12 || q.height > 80) return false
			if (e.matches('img, svg')) return !e.closest('button') && q.width >= 24
			return getComputedStyle(e).backgroundImage.startsWith('url(') && !e.textContent.trim()
		})
		let logo = pics.sort((a, b) => box(a).left - box(b).left)[0] || null
		let logoBox = logo && box(logo)
		// A logo drawn as a pseudo-element's background (the brand link's ::before): measured at its own size, placed at the
		// start of its element's content.
		if (!logo) {
			for (const e of [...bar.querySelectorAll('a, span, div')].filter((x) => visible(x) && box(x).left <= br.left + br.width * 0.3)) {
				const ps = getComputedStyle(e, '::before'), cs = getComputedStyle(e)
				if (!ps.backgroundImage.startsWith('url(') || px(ps.width) < 20 || px(ps.height) < 12) continue
				const q = box(e)
				const w = px(ps.width), h = px(ps.height), x = q.left + px(cs.paddingLeft) + px(cs.borderLeftWidth) + px(ps.marginLeft)
				logo = e; logoBox = { left: x, top: q.top + (q.height - h) / 2, width: w, height: h, right: x + w, bottom: q.top + (q.height + h) / 2 }
				break
			}
		}
		if (logo) add('header: logo', logo, { w: round(logoBox.width), h: round(logoBox.height), insetLeft: round(logoBox.left - br.left), middle: midOf(logoBox.top, logoBox.height) })
		// The brand: the text in the link (or block) that holds the logo, the app name and the organisation over it.
		let brand = logo && (logo.closest('a') || (textLeaves(logo).length ? logo : logo.parentElement))
		while (brand && brand !== bar && !textLeaves(brand).length) brand = brand.parentElement
		const brandTexts = brand && brand !== bar ? textLeaves(brand).filter((t) => !t.el.closest('button, nav')) : []
		brandTexts.sort((a, b) => a.y - b.y)
		brandTexts.forEach((t, i) => add(brandTexts.length > 1 && i === brandTexts.length - 1 ? 'header: app name' : brandTexts.length > 1 ? 'header: organisation' : 'header: app name', t.el, { ...font(t.el), insetLeft: round(t.x - br.left) }, null))
		const inBrand = (el) => brand && brand !== bar && brand.contains(el)
		// The user menu: a round picture (initials or a photo) of 24 to 56px in the right part of the bar. A set that gives
		// its avatars another item shape (Office EU's square tag) still names the element an avatar, so that name counts too.
		const namedAvatar = (e) => /avatar/i.test(typeof e.className === 'string' ? e.className : e.getAttribute('class') || '')
		const avatar = [...bar.querySelectorAll('*')].find((e) => {
			if (!visible(e) || !onBar(e)) return false
			const q = box(e), cs = getComputedStyle(e)
			if (e.matches('button, a, [role=button], [role=link]') || (!e.querySelector('img') && !e.matches('img') && text(e).length > 3)) return false
			// A round count on a button (a bell's red "4" pill of 24px) is a badge, not a picture of the user: initials are letters.
			if (/^[0-9]+\+?$/.test(text(e).trim())) return false
			return q.left >= br.left + br.width * 0.55 && q.width >= 24 && q.width <= 56 && Math.abs(q.width - q.height) <= 2 && (px(cs.borderTopLeftRadius) >= q.width * 0.45 || namedAvatar(e)) && (opaque(cs.backgroundColor) || e.querySelector('img') || e.matches('img') || cs.backgroundImage.startsWith('url('))
		}) || null
		let userCtl = avatar && (avatar.closest('button, a, [role=button]') || avatar.parentElement)
		if (avatar) {
			const acs = getComputedStyle(avatar)
			add('header: avatar', avatar, { w: round(box(avatar).width), h: round(box(avatar).height), background: opaque(acs.backgroundColor) ? acs.backgroundColor : null, color: acs.color, fontSize: px(acs.fontSize), fontWeight: Number(acs.fontWeight), middle: mid(avatar) })
			// The name and the role beside the avatar: text in the same control, or in the avatar's row to its right.
			let row = userCtl
			for (let i = 0; row && row !== bar && i < 3 && !textLeaves(row).filter((t) => !avatar.contains(t.el)).length; i++) row = row.parentElement
			const lines = row && row !== bar ? textLeaves(row).filter((t) => !avatar.contains(t.el) && t.x >= box(avatar).left).sort((a, b) => a.y - b.y) : []
			if (lines[0]) add('header: user name', lines[0].el, { ...font(lines[0].el), gapFromAvatar: round(lines[0].x - box(avatar).right) })
			if (lines[1]) add('header: user role', lines[1].el, { ...font(lines[1].el) })
			if (row && row !== bar) userCtl = row
		}
		// A control laid over the avatar (Nextcloud's menu button under a drawn user chip) is the user menu too.
		const overAvatar = (el) => { if (!avatar) return false; const a = box(avatar), q = box(el), cx = a.left + a.width / 2, cy = a.top + a.height / 2; return q.left <= cx && q.right >= cx && q.top <= cy && q.bottom >= cy }
		const inUser = (el) => (userCtl && userCtl.contains(el)) || overAvatar(el)
		// A bare search field (no ground and no border of its own) inside a taller box that draws it is measured as that box.
		// OpenProject's header search is an 18px transparent input several levels inside a 44px round pill. The box must
		// hold this field alone, enclose it, and stay field-sized (at most 64px high, 160px wider), so the bar is never it.
		const bareSearchFrame = (field) => {
			const r0 = box(field)
			if (opaque(getComputedStyle(field).backgroundColor) || borderOf(field).width) return field
			for (let e = field.parentElement, i = 0; e && e !== bar && i < 6; e = e.parentElement, i++) {
				const q = box(e)
				if (q.height > 64 || q.width > r0.width + 160 || q.left > r0.left + 1 || q.top > r0.top + 1 || q.right < r0.right - 1 || q.bottom < r0.bottom - 1) return field
				if (e.querySelectorAll('input:not([type=hidden]), textarea, select').length > 1) return field
				if (opaque(getComputedStyle(e).backgroundColor) || borderOf(e).width) return e
			}
			return field
		}
		// The search: a search field, or a control that opens one (named Zoeken or Search).
		const field = [...bar.querySelectorAll('input[type=search], [role=search] input, [role=searchbox], input[type=text]')].find((f) => visible(f) && onBar(f))
		const searchBtn = field ? null : [...bar.querySelectorAll('button, a, [role=button]')].find((b) => visible(b) && onBar(b) && /^(zoek|search|doorzoek|unified search)/i.test((b.getAttribute('aria-label') || text(b) || b.title || '').trim()))
		const search = field || searchBtn
		if (search) {
			const frame = field ? (() => { let f = field; for (let e = field.parentElement, i = 0; e && i < 3; e = e.parentElement, i++) { const q = box(e); if (borderOf(e).width && Math.abs(q.height - box(field).height) <= 12) f = e } return f === field ? bareSearchFrame(field) : f })() : search
			const cs = getComputedStyle(field || search)
			// A field and a button drawn as a field (Nextcloud's unified search) look the same: the box, the placeholder or
			// label's type and where its text starts are measured, not which element it is.
			const lbl = field ? null : leafText(search)[0]
			const ic = iconOf(field ? (field.closest('[role=search], form') || frame) : search)
			add('header: search', frame, { w: round(box(frame).width), h: round(box(frame).height), borderRadius: radiusOf(frame), border: borderOf(frame).width, borderColor: borderOf(frame).color, borderBottom: px(getComputedStyle(frame).borderBottomWidth), background: paintedGround(frame), fontSize: field ? px(cs.fontSize) : lbl ? px(getComputedStyle(lbl.el).fontSize) : null, textInsetLeft: field ? round(px(cs.paddingLeft) + box(field).left - box(frame).left) : lbl ? round(lbl.x - box(frame).left) : null, iconSize: ic ? ic.w : 0, middle: mid(frame) })
		}
		const inSearch = (el) => search && (search.contains(el) || el.contains(search) || (search.closest('[role=search], form') || search).contains(el))
		// Separators: a thin vertical rule between groups.
		// The rule is drawn by an element of its own, by one side's border of an element of the rule's height, or by an
		// element's ::before or ::after (a 1px divider before the user menu). Each is one separator, wherever it comes from.
		const ruleSize = (w, h) => w <= 2 && h >= 16 && h <= 48
		const shownOnBar = [...bar.querySelectorAll('*')].filter((e) => shown(e) && onBar(e))
		const rules = []
		for (const e of shownOnBar) {
			const q = box(e), cs = getComputedStyle(e)
			if (ruleSize(q.width, q.height) && opaque(cs.backgroundColor) && !e.children.length) { rules.push({ el: e, x: q.left, rect: rect(e), h: q.height, background: cs.backgroundColor }); continue }
			if (q.height >= 16 && q.height <= 48 && !(px(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none') && !(px(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== 'none')) {
				for (const side of ['Left', 'Right']) {
					const w = px(cs[`border${side}Width`])
					if (!(w > 0 && w <= 2 && cs[`border${side}Style`] !== 'none' && opaque(cs[`border${side}Color`]))) continue
					const x = side === 'Left' ? q.left : q.right - w
					rules.push({ el: e, x, rect: { x: round(x), y: round(q.top), w: round(w), h: round(q.height) }, h: q.height, background: cs[`border${side}Color`] })
				}
			}
			for (const s of pseudos(e)) {
				if (s.text || !ruleSize(s.rect.width, s.rect.height) || !opaque(s.ps.backgroundColor)) continue
				rules.push({ el: e, x: s.rect.left, rect: { x: round(s.rect.left), y: round(s.rect.top), w: round(s.rect.width), h: round(s.rect.height) }, h: s.rect.height, background: s.ps.backgroundColor })
			}
		}
		rules.sort((a, b) => a.x - b.x).forEach((r, i) => parts.push({ el: r.el, role: 'chrome', part: 'header: separator', title: `header: separator ${i + 1}`, label: String(i + 1), rect: r.rect, props: { h: round(r.h), background: r.background } }))
		// Controls: pinned app links (text links), text buttons (create), icon buttons (app menu, notifications, contacts).
		const ctls = [...bar.querySelectorAll('a, button, [role=button], [role=menuitem], [role=link]')]
			.filter((c) => visible(c) && onBar(c) && !inBrand(c) && !inUser(c) && !inSearch(c) && !c.parentElement.closest('a, button, [role=button]'))
		for (const c of ctls) {
			const q = box(c), cs = getComputedStyle(c)
			if (q.width < 16 || q.height < 16) continue
			const t = text(c).replace(/\s*[0-9]+\+?\s*$/, '').trim()
			const badge = badgeOf(c)
			const name = (c.getAttribute('aria-label') || c.title || '').replace(/,.*$/, '').trim()
			if (t) {
				const link = c.matches('a, [role=link], [role=menuitem]') && !borderOf(c).width
				const lf = leafText(c)[0]
				add(link ? 'header: app link' : 'header: button', c, { h: round(q.height), paddingLeft: round(px(cs.paddingLeft)), paddingRight: round(px(cs.paddingRight)), borderRadius: radiusOf(c), background: paintedGround(c), border: borderOf(c).width, ...(lf ? font(lf.el) : {}), current: current(c), icon: iconOf(c) ? 'icon' : 'none', middle: mid(c), ...(badge ? { badge: badge.props } : {}) }, t)
			} else if (iconOf(c)) {
				const ic = iconOf(c)
				add('header: icon button', c, { w: round(q.width), h: round(q.height), borderRadius: radiusOf(c), background: paintedGround(c), iconSize: ic.w, iconColor: ic.color, iconStyle: ic.style, badge: markOf(c), ...(badge ? { count: badge.props } : {}), middle: mid(c) }, name || null)
			}
		}
		// A menu dropped from a control in the bar (a create menu, opened by a button with aria-haspopup): a [role=menu]
		// or listbox below the bar, or the panel an expanded control names in aria-controls. Not the app menu (tiles).
		// Its panel and each item are parts of the bar, so a board of the bar with that menu open measures both.
		const opened = [...bar.querySelectorAll('[aria-expanded=true][aria-controls]')].map((c) => document.getElementById(c.getAttribute('aria-controls'))).filter(Boolean)
		const drops = [...new Set([...bar.querySelectorAll('[role=menu], [role=listbox]'), ...opened])]
			.filter((d) => visible(d) && !onBar(d) && box(d).top >= br.top && (!menu || !(menu.contains(d) || d.contains(menu))) && d.querySelectorAll('[role=menuitem], [role=option], a, button').length >= 1)
			.filter((d, i, all) => !all.some((o) => o !== d && o.contains(d)))
		for (const d of drops) {
			// The framed box people see: the menu itself, or the innermost wrapper around it that draws the frame.
			let panel = d
			if (!framedBox(d)) for (let e = d.parentElement, i = 0; e && e !== bar && i < 3; e = e.parentElement, i++) if (framedBox(e)) { panel = e; break }
			const pr = box(panel), pcs = getComputedStyle(panel)
			const opener = [...bar.querySelectorAll('[aria-expanded=true]')].find((c) => onBar(c)) || null
			add('header: menu', panel, {
				w: round(pr.width), borderRadius: radiusOf(panel), border: borderOf(panel).width, borderColor: borderOf(panel).color, background: paintedGround(panel),
				boxShadow: pcs.boxShadow === 'none' ? 'none' : 'shadow', paddingTop: round(px(pcs.paddingTop)), paddingLeft: round(px(pcs.paddingLeft)),
				gapBelowBar: round(pr.top - br.bottom), ...(opener ? { alignRight: round(box(opener).right - pr.right) } : {}),
			})
			const items = [...d.querySelectorAll('[role=menuitem], [role=option], a, button')].filter((t) => visible(t) && text(t) && !t.parentElement.closest('[role=menuitem], [role=option], a, button'))
			for (const t of items) {
				const q = box(t), lf = leafText(t)[0], ic = iconOf(t)
				add('header: menu item', t, {
					h: round(q.height), w: round(q.width), insetLeft: round(q.left - pr.left), textInsetLeft: lf ? round(lf.x - q.left) : null, borderRadius: radiusOf(t),
					background: paintedGround(t), ...(lf ? font(lf.el) : {}), iconSize: ic ? ic.w : 0, iconColor: ic ? ic.color : null, iconStyle: ic ? ic.style : null, iconGround: groundOf(ic, t),
				}, lf ? lf.text : text(t))
			}
			// A title or a hint in the menu, outside its items.
			for (const t of textLeaves(d)) if (!items.some((x) => x.contains(t.el))) add('header: menu text', t.el, { ...font(t.el) }, t.text)
		}
	}

	if (nav) {
		const nr = box(nav), ncs = getComputedStyle(nav)
		add('nav: panel', nav, { w: round(nr.width), background: paintedGround(nav) === CLEAR ? bgBehind(nav) : paintedGround(nav), borderRight: px(ncs.borderRightWidth), borderRightColor: px(ncs.borderRightWidth) ? ncs.borderRightColor : null })
		const ctls = [...nav.querySelectorAll('a, button, [role=button], [role=menuitem], [role=treeitem], [role=link]')]
			.filter((c) => visible(c) && text(c) && !c.parentElement.closest('a, button, [role=button], [role=menuitem]') && box(c).height >= 24 && box(c).height <= 72)
		// The create button: a control with a ground of its own, above the first item, wide in the panel.
		const create = ctls.find((c) => { const g = paintedGround(c); return g !== CLEAR && g !== bgBehind(nav) && !current(c) && box(c).width >= nr.width * 0.5 && box(c).top < nr.top + 120 })
		if (create) {
			const lf = leafText(create)[0], cs = getComputedStyle(create)
			add('nav: create button', create, { w: round(box(create).width), h: round(box(create).height), insetLeft: round(box(create).left - nr.left), borderRadius: radiusOf(create), background: paintedGround(create), ...(lf ? font(lf.el) : {}), icon: iconOf(create) ? 'icon' : 'none', boxShadow: cs.boxShadow === 'none' ? 'none' : 'shadow' }, text(create))
		}
		const items = ctls.filter((c) => c !== create)
		const rows = []
		for (const c of items) {
			const q = box(c)
			// The row that draws the item: the link, or the list item around it when that one paints the ground.
			// The row that draws the item: the link, or an ancestor of its height that holds only this item (Nextcloud's
			// entry, which paints the active ground and accent and holds the count beside the link).
			let row = c
			for (let e = c.parentElement, i = 0; e && e !== nav && i < 3; e = e.parentElement, i++) {
				if (Math.abs(box(e).height - q.height) > 4 || box(e).width < q.width || ctls.some((o) => o !== c && e.contains(o))) break
				row = e
			}
			rows.push(row)
			const badge = badgeOf(row)
			const lf = leafText(c).filter((t) => !badge || !badge.el || !badge.el.contains(t.el))[0]
			const ic = iconOf(c)
			const label = lf ? lf.text : text(c)
			const g = paintedGround(row)
			add('nav: item', row, {
				h: round(box(row).height), w: round(box(row).width), insetLeft: round(box(row).left - nr.left), textInsetLeft: lf ? round(lf.x - box(row).left) : null,
				borderRadius: radiusOf(row), background: g === bgBehind(nav) ? CLEAR : g, ...(lf ? font(lf.el) : {}), current: current(c),
				accent: [row, ...row.querySelectorAll('*')].filter((e) => Math.abs(box(e).height - box(row).height) <= 2).map(accentOf).find((a) => a.width) || { width: 0, color: null },
				iconSize: ic ? ic.w : 0, iconColor: ic ? ic.color : null, iconStyle: ic ? ic.style : null, badge: markOf(row), ...(badge ? { count: badge.props } : {}),
			}, label)
		}
		// Section captions: text outside the items and the create button, set smaller or in capitals.
		const owned = [create, ...rows].filter(Boolean)
		for (const t of textLeaves(nav)) {
			if (owned.some((o) => o.contains(t.el)) || t.el.closest('a, button') || /^\s*[0-9]+\+?\s*$/.test(t.text)) continue
			const f = font(t.el)
			if (!(f.fontSize <= 13.5 || f.textTransform === 'uppercase' || /^h[2-6]$/i.test(t.el.tagName) || t.el.closest('[class*=caption]'))) continue
			add('nav: caption', t.el, { ...f, insetLeft: round(t.x - nr.left) }, t.text)
		}
	}

	if (menu) {
		const mr = box(menu), mcs = getComputedStyle(menu)
		add('appmenu: panel', menu, { w: round(mr.width), borderRadius: radiusOf(menu), border: borderOf(menu).width, borderColor: borderOf(menu).color, background: paintedGround(menu), boxShadow: mcs.boxShadow === 'none' ? 'none' : 'shadow', paddingTop: round(px(mcs.paddingTop)), paddingLeft: round(px(mcs.paddingLeft)) })
		const tiles = [...menu.querySelectorAll('a, [role=menuitem], button')].filter((t) => tileLike(t) && !t.parentElement.closest('a, [role=menuitem], button'))
		for (const t of tiles) {
			const q = box(t), cs = getComputedStyle(t)
			const ic = iconOf(t)
			const lines = leafText(t).sort((a, b) => a.y - b.y)
			const g = paintedGround(t)
			add('appmenu: tile', t, {
				w: round(q.width), h: round(q.height), borderRadius: radiusOf(t), background: g, border: borderOf(t).width, borderColor: borderOf(t).color, boxShadow: cs.boxShadow === 'none' ? 'none' : 'shadow',
				current: current(t), iconSize: ic ? ic.w : 0, iconColor: ic ? ic.color : null, iconStyle: ic ? ic.style : null, iconTop: ic ? round((ic.top ?? box(ic.el).top) - q.top) : null, iconGround: groundOf(ic, t),
				name: lines[0] ? font(lines[0].el) : null, description: lines[1] ? { ...font(lines[1].el), present: 'present' } : { present: 'absent' },
			}, lines[0] ? lines[0].text : text(t))
		}
		// Headings and section captions: text outside the tiles, as a title, a section name or a hint.
		for (const t of textLeaves(menu)) {
			if (tiles.some((x) => x.contains(t.el)) || t.el.closest('button, a, input, [role=menuitem]')) continue
			const f = font(t.el)
			const heading = /^h[1-6]$/i.test(t.el.tagName) || t.el.closest('h1, h2, h3, h4, h5, h6, [role=heading]')
			const caption = !heading && (f.textTransform === 'uppercase' || f.fontWeight >= 600)
			add(heading ? 'appmenu: title' : caption ? 'appmenu: section' : 'appmenu: text', t.el, { ...f }, t.text)
		}
	}
	// compdiff --chrome <areas>: only those areas' parts are measured (an app menu board measures the menu, not the top
	// bar it opens under). The other areas stay out of scope as chrome, as without --chrome.
	const areas = Array.isArray(window.__compdiffChrome) ? window.__compdiffChrome : null
	return { parts: areas ? parts.filter((p) => areas.includes(p.part.split(':')[0])) : parts, roots: [bar, nav, menu].filter(Boolean) }
}
