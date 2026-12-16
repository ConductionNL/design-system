// WCAG check for the conduction boards: axe (WCAG 2.0-2.2 A/AA) plus a count of targets under 24x24 px.
// Serve preview/ first: `python3 -m http.server 8765` from preview/, then `npm run check:wcag [-- <prefix>]`.
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'
const prefix = process.argv[2] || 'conduction-'
const base = 'http://localhost:8765/screens/boards/'
const idx = await (await fetch('http://localhost:8765/screens/screens.json')).json()
const ids = Object.keys(idx.boards).filter((k) => k.startsWith(prefix))
const b = await chromium.launch()
let failing = 0
for (const id of ids) {
	const w = idx.boards[id].w || 1440, h = idx.boards[id].h || 1000
	const c = await b.newContext({ viewport: { width: w, height: Math.min(h, 2000) } })
	const p = await c.newPage()
	await p.goto(base + id + '.html'); await p.waitForTimeout(2000)
	const r = await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
	// WCAG 2.5.8 exempts links inline in running text. A visually hidden control (skip link, a checkbox
	// drawn by its label) is no pointer target: what you click is its label, so that is what gets measured.
	const small = await p.evaluate(() => [...document.querySelectorAll('button, a, [role=button], input, [role=tab]')].filter((e) => {
		let r = e.getBoundingClientRect()
		if (r.width <= 1 || r.height <= 1) {
			const l = e.closest('label') || (e.id && document.querySelector(`label[for="${e.id}"]`))
			if (!l) return false
			r = l.getBoundingClientRect()
		}
		if (!(r.width > 0 && (r.width < 24 || r.height < 24))) return false
		if (e.tagName === 'A' && e.closest('p, td') && getComputedStyle(e).display === 'inline') return false
		return true
	}).length)
	if (r.violations.length) failing++
	console.log(`${id}: ${r.violations.map((x) => `${x.id}(${x.nodes.length})`).join(' ') || 'axe clean'}; targets<24px: ${small}`)
	if (process.env.VERBOSE) for (const v of r.violations) for (const n of v.nodes) console.log(`   ${v.id}: ${n.target.join(' ')} :: ${(n.failureSummary || '').replace(/\s+/g, ' ').slice(0, 220)}`)
	await c.close()
}
await b.close()
process.exitCode = failing ? 1 : 0
