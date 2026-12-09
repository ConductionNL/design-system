// node --test scripts/screens/compdiff/pagebg.test.mjs
// Needs a playwright package (PLAYWRIGHT_MODULE) and Chrome (CHROME); the browser test skips without them.
// The page background is the content area's colour; a spec that ignores the content area (--ignore "#app-content")
// measures only the chrome, so its page background is not compared (kvk-CreateMenu: an empty grey board area against
// live's white Dossiq page).
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { pageBackgroundPair, STRIP, stripIgnored } from './pagebg.mjs'

const require = createRequire(import.meta.url)
const CHROME = process.env.CHROME || '/opt/google/chrome/chrome'
let chromium = null
try {
	chromium = require(process.env.PLAYWRIGHT_MODULE || 'playwright').chromium
} catch {
	chromium = null
}
const skip = !chromium || !fs.existsSync(CHROME) ? 'no playwright or Chrome' : false

test('the pair is kept when neither side ignores the content area', () => {
	const b = { background: 'rgb(239, 239, 239)', share: 90 }, l = { background: 'rgb(255, 255, 255)', share: 90 }
	assert.deepEqual(pageBackgroundPair(b, l, { board: false, live: false }), { board: b, live: l })
})

test('the pair is dropped on both sides when either side ignores the content area', () => {
	const b = { background: 'rgb(239, 239, 239)', share: 90 }, l = { background: 'rgb(255, 255, 255)', share: 90 }
	for (const ignored of [{ board: false, live: true }, { board: true, live: false }]) {
		const p = pageBackgroundPair(b, l, ignored)
		assert.equal(p.board, null)
		assert.equal(p.live, null)
	}
})

test('stripIgnored sees a marked content area under the strip, and nothing else', { skip }, async () => {
	const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] })
	try {
		const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
		const body = (mark) => `<!doctype html><html><body style="margin:0"><header style="height:68px"></header>
			<nav style="position:absolute;left:0;top:68px;width:264px;bottom:0"></nav>
			<main id="app-content" ${mark ? 'data-compdiff-ignore' : ''} style="position:absolute;left:264px;top:68px;right:0;bottom:0"><p>x</p></main></body></html>`
		await page.setContent(body(true))
		assert.equal(await page.evaluate(stripIgnored, STRIP), true)
		await page.setContent(body(false))
		assert.equal(await page.evaluate(stripIgnored, STRIP), false)
	} finally {
		await browser.close()
	}
})
