// WCAG AA contrast check over the built OpenProject boards (Op*), at 1440 x 900.
//
//   python3 scripts/screens/build.py          # builds preview/screens/boards
//   (cd preview && python3 -m http.server 8765) &
//   node scripts/screens/op-contrast.mjs [prefix]      # default prefix: Op
//   VERBOSE=1 node scripts/screens/op-contrast.mjs OpNav
//
// Runs only axe's color-contrast rule (WCAG 1.4.3) and groups the failures by region: the top bar, the menu and
// the tables, so a defect can be filed against the part that owns it. Exits 1 when any board has a failure.
// scripts/boards-wcag.mjs is the wider check (every A/AA rule plus target size) for the conduction boards.
import { chromium } from 'playwright'
import AxeBuilder from '@axe-core/playwright'

const prefix = process.argv[2] || 'Op'
const origin = process.env.BOARDS_ORIGIN || 'http://localhost:8765'
const idx = await (await fetch(`${origin}/screens/screens.json`)).json()
const ids = Object.keys(idx.boards).filter((k) => k.startsWith(prefix))
if (!ids.length) {
	console.error(`no board starts with "${prefix}"`)
	process.exit(2)
}

const regionOf = (selector) => {
	if (/op-nav|opnav|\bnav\b/i.test(selector)) return 'menu'
	if (/header|op-bar|op-search|op-hd/i.test(selector)) return 'bar'
	if (/table|\btd\b|\bth\b|\btr\b/i.test(selector)) return 'table'
	return 'page'
}

const browser = await chromium.launch()
const totals = { bar: 0, menu: 0, table: 0, page: 0 }
const pairs = new Map()
let failingBoards = 0
for (const id of ids) {
	const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
	const page = await context.newPage()
	await page.goto(`${origin}/screens/boards/${id}.html`)
	await page.waitForTimeout(1500)
	const result = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze()
	const nodes = result.violations.flatMap((v) => v.nodes)
	const byRegion = { bar: 0, menu: 0, table: 0, page: 0 }
	for (const node of nodes) {
		byRegion[regionOf(node.target.join(' ') + ' ' + node.html)]++
		const d = node.any?.[0]?.data || {}
		const key = `${d.fgColor} on ${d.bgColor} (${d.contrastRatio}:1, needs ${d.expectedContrastRatio})`
		const entry = pairs.get(key) || { count: 0, boards: new Set() }
		entry.count++
		entry.boards.add(id)
		pairs.set(key, entry)
	}
	for (const key of Object.keys(totals)) totals[key] += byRegion[key]
	if (nodes.length) failingBoards++
	console.log(`${id}: ${nodes.length ? `${nodes.length} contrast failures (bar ${byRegion.bar}, menu ${byRegion.menu}, table ${byRegion.table}, page ${byRegion.page})` : 'contrast clean'}`)
	if (process.env.VERBOSE) {
		for (const node of nodes) console.log(`   ${node.target.join(' ')} :: ${(node.failureSummary || '').replace(/\s+/g, ' ').slice(0, 200)}`)
	}
	await context.close()
}
await browser.close()
console.log(`\n${ids.length} boards, ${failingBoards} with contrast failures: bar ${totals.bar}, menu ${totals.menu}, table ${totals.table}, page ${totals.page}`)
console.log('\nColour pairs that fail, most frequent first:')
for (const [key, e] of [...pairs].sort((a, b) => b[1].count - a[1].count).slice(0, 25)) console.log(`  ${e.count} x ${key} on ${e.boards.size} boards`)
process.exitCode = failingBoards ? 1 : 0
