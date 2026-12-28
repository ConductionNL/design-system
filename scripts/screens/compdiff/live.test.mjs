// node --test scripts/screens/compdiff/live.test.mjs
// The live side: which account a board is measured as, elements a spec leaves out, and the wait for a table whose
// selection column renders late. The browser tests need PLAYWRIGHT_MODULE and Chrome, and skip without them.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { accountFor, applyInjection, browserEnv, focusRingsOff, loginFields, LOGIN_FIELDS, markIgnored, parkPointer, readInjection, readMethods, readPosts, resetScroll, routeId, sessionEntries, tableShape, leaveClosedSelect, loadingIndicators, retryOnce, chunks, signInForms, signInFormsAfterReplay, trackRequests, waitForLoaded, waitForQuiet, waitForTables, waitForTransitions } from './live.mjs'

const require = createRequire(import.meta.url)
const CHROME = process.env.CHROME || '/opt/google/chrome/chrome'
let chromium = null
try {
	chromium = require(process.env.PLAYWRIGHT_MODULE || 'playwright').chromium
} catch {
	chromium = null
}
const skip = !chromium || !fs.existsSync(CHROME) ? 'no playwright or Chrome' : false

/**
 * Runs a test body against a page made of the given body.
 *
 * @param {string} body The HTML of the page body.
 * @param {Function} fn Receives the page.
 * @return {Promise<void>}
 */
async function withPage(body, fn) {
	const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] })
	try {
		const page = await browser.newPage()
		await page.setContent(`<!doctype html><html><body>${body}</body></html>`)
		await fn(page)
	} finally {
		await browser.close()
	}
}

test('a board is measured as the default user, a named role, or nobody', () => {
	const env = { COMPDIFF_USER: 'pieter', COMPDIFF_PASSWORD: 'p', COMPDIFF_VIEWER_USER: 'bezoeker', COMPDIFF_VIEWER_PASSWORD: 'v' }
	assert.deepEqual(accountFor(undefined, env), { user: 'pieter', password: 'p' })
	assert.deepEqual(accountFor('viewer', env), { user: 'bezoeker', password: 'v' })
	assert.equal(accountFor('none', env), null)
	assert.throws(() => accountFor('editor', env), /COMPDIFF_EDITOR_USER/)
})

test('waits for a selection column that renders after the rest of the table', { skip }, async () => {
	const table = '<table><thead><tr><th>Naam</th><th>Status</th></tr></thead><tbody><tr><td>A</td><td>B</td></tr></tbody></table>'
	await withPage(table, async (page) => {
		// The rows get their checkbox cell first, the head its column 600 ms later.
		await page.evaluate(() => {
			document.querySelector('tbody tr').insertAdjacentHTML('afterbegin', '<td><input type="checkbox"></td>')
			setTimeout(() => document.querySelector('thead tr').insertAdjacentHTML('afterbegin', '<th></th>'), 600)
		})
		assert.equal((await page.evaluate(tableShape)).ready, false)
		assert.equal(await waitForTables(page, { timeout: 5000, still: 300 }), true)
		assert.equal(await page.evaluate(() => document.querySelectorAll('thead th').length), 3)
	})
})

test('gives up on a table that never settles, and does not wait on a page without tables', { skip }, async () => {
	await withPage('<table><thead><tr><th>A</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>', async (page) => {
		assert.equal(await waitForTables(page, { timeout: 600, still: 100 }), false)
	})
	await withPage('<p>geen tabel</p>', async (page) => {
		assert.equal(await waitForTables(page, { timeout: 600, still: 0 }), true)
	})
})

test('marks the elements a spec leaves out', { skip }, async () => {
	await withPage('<button>Zoeken</button><button>Deze site bewerken</button>', async (page) => {
		assert.equal(await markIgnored(page, 'button:has-text("Deze site bewerken") | #nothing'), 1)
		assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('[data-compdiff-ignore]')].map((e) => e.textContent)), ['Deze site bewerken'])
		assert.equal(await markIgnored(page, undefined), 0)
	})
})

test('a quiet page is measured within seconds, not after the full settle', { skip }, async () => {
	await withPage('<main><p>Klaar</p></main>', async (page) => {
		const r = await waitForQuiet(page, trackRequests(page), { min: 300, max: 8000, quiet: 500 })
		assert.equal(r.quiet, true)
		assert.ok(r.waited < 2000, `waited ${r.waited} ms`)
	})
})

test('a page that keeps changing its layout waits the full maximum', { skip }, async () => {
	await withPage('<main><div id="g" style="height:10px"></div></main><script>let h = 10; setInterval(() => { h += 5; document.getElementById("g").style.height = h + "px" }, 200)</script>', async (page) => {
		const r = await waitForQuiet(page, trackRequests(page), { min: 300, max: 2500, quiet: 500 })
		assert.equal(r.quiet, false)
		assert.ok(r.waited >= 2500)
	})
})

test('a request in flight keeps the page busy, a long poll does not', { skip }, async () => {
	const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] })
	try {
		const page = await browser.newPage()
		// A slow data call answers after 1.5 s; the push call never answers.
		await page.route('http://compdiff.test/**', (route) => {
			const u = route.request().url()
			if (u.endsWith('/push')) return
			if (u.endsWith('/data')) return setTimeout(() => route.fulfill({ status: 200, body: '{}' }).catch(() => {}), 1500)
			return route.fulfill({ status: 200, contentType: 'text/html', body: '<main>Laden</main><script>fetch("/push"); setTimeout(() => fetch("/data"), 100)</script>' })
		})
		const requests = trackRequests(page, { longPoll: 2500 })
		await page.goto('http://compdiff.test/', { waitUntil: 'load' })
		const r = await waitForQuiet(page, requests, { min: 200, max: 6000, quiet: 500 })
		assert.equal(r.quiet, true)
		assert.ok(r.waited >= 1500, `measured after ${r.waited} ms, before the data call answered`)
		assert.ok(r.waited < 5000, `waited ${r.waited} ms for a long poll`)
	} finally {
		await browser.close()
	}
})

test('--session seeds the live page\'s session storage: a string as is, anything else as JSON', () => {
	assert.deepEqual(sessionEntries(undefined), [])
	assert.deepEqual(sessionEntries('{"cn-access-purposes":["cn-access-purpose:dossiq-case:e0b3"],"tab":"vth"}'), [
		['cn-access-purposes', '["cn-access-purpose:dossiq-case:e0b3"]'],
		['tab', 'vth'],
	])
	assert.throws(() => sessionEntries('[1,2]'), /--session/)
	assert.throws(() => sessionEntries('not json'), /--session/)
})

test('--read-post lets a POST that only reads through, by path glob; every other write stays refused', () => {
	const allowed = readPosts('/apps/openregister/api/objects/*/case/dedup-check|/apps/dossiq/api/search')
	assert.equal(allowed('POST', 'http://localhost:8080/index.php/apps/openregister/api/objects/dossiq/case/dedup-check'), true)
	assert.equal(allowed('POST', 'http://localhost:8080/apps/dossiq/api/search?q=x'), true)
	assert.equal(allowed('POST', 'http://localhost:8080/index.php/apps/openregister/api/objects/dossiq/case'), false)
	assert.equal(allowed('PUT', 'http://localhost:8080/index.php/apps/openregister/api/objects/dossiq/case/dedup-check'), false)
	assert.equal(readPosts(undefined)('POST', 'http://localhost:8080/apps/dossiq/api/search'), false)
})

test('--read-methods lets CalDAV reads through under /remote.php/dav/ only; every write stays refused', () => {
	const allowed = readMethods('PROPFIND|report')
	assert.equal(allowed('PROPFIND', 'http://localhost:8080/remote.php/dav/calendars/admin/'), true)
	assert.equal(allowed('REPORT', 'http://localhost:8080/remote.php/dav/calendars/admin/personal/'), true)
	assert.equal(allowed('PROPFIND', 'http://localhost:8080/apps/dossiq/api/cases'), false)
	assert.equal(allowed('PROPFIND', 'http://localhost:8080/index.php/remote.php/dav/calendars/admin/'), false)
	for (const write of ['PUT', 'POST', 'DELETE', 'PROPPATCH', 'MKCOL', 'MKCALENDAR', 'MOVE', 'COPY', 'LOCK']) {
		assert.equal(allowed(write, 'http://localhost:8080/remote.php/dav/calendars/admin/personal/x.ics'), false, write)
	}
	assert.equal(readMethods(undefined)('PROPFIND', 'http://localhost:8080/remote.php/dav/calendars/admin/'), false)
	assert.throws(() => readMethods('PROPFIND|PROPPATCH'), /PROPPATCH/)
	assert.throws(() => readMethods('MKCOL'), /--read-methods/)
})

test('the document and an inner scroll area scrolled by a hash are scrolled back to the top', { skip }, async () => {
	const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] })
	try {
		const page = await browser.newPage({ viewport: { width: 800, height: 600 } })
		await page.setContent(`<div id="app-content" style="height:400px;overflow:auto"><h1>Instellingen</h1><div style="height:1200px"></div><section id="section-kadaster">Kadaster</section></div><div style="height:2000px"></div>`)
		await page.evaluate(() => { document.getElementById('section-kadaster').scrollIntoView(); window.scrollTo(0, 300) })
		assert.ok(await page.evaluate(() => document.getElementById('app-content').scrollTop > 0))
		assert.equal(await resetScroll(page), 2)
		assert.deepEqual(await page.evaluate(() => [document.getElementById('app-content').scrollTop, document.scrollingElement.scrollTop]), [0, 0])
	} finally {
		await browser.close()
	}
})

test('after a click the pointer is parked over no control, so a hover ground is not measured', { skip }, async () => {
	const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] })
	try {
		const page = await browser.newPage({ viewport: { width: 800, height: 600 } })
		await page.setContent(`<style>button{background:#fff}button:hover{background:rgb(240,241,243)}</style><button id="meer" style="position:absolute;left:600px;top:20px;height:40px">Meer</button><button style="position:absolute;right:0;bottom:0;width:40px;height:40px">AI</button>`)
		await page.click('#meer')
		const bg = () => page.evaluate(() => getComputedStyle(document.getElementById('meer')).backgroundColor)
		assert.equal(await bg(), 'rgb(240, 241, 243)')
		const spot = await parkPointer(page)
		assert.ok(spot)
		assert.equal(await bg(), 'rgb(255, 255, 255)')
		assert.equal(await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y).closest('button'), spot), false)
	} finally {
		await browser.close()
	}
})

test('a session seed keyed by the record follows the route\'s record id ({routeId}), so a lookup route keeps it', () => {
	const id = 'e0b306d2-c523-5938-9b5c-3474d292dc01'
	assert.equal(routeId(`/apps/dossiq/cases/${id}?tab=x`), id)
	assert.equal(routeId('/apps/dossiq/cases'), null)
	assert.deepEqual(sessionEntries('{"cn-access-purposes":["cn-access-purpose:case:{routeId}"]}', id), [['cn-access-purposes', `["cn-access-purpose:case:${id}"]`]])
	assert.throws(() => sessionEntries('{"k":"{routeId}"}', null), /no record id/)
})

test('waits for a widget that fills seconds after the page, until no loading indicator shows', { skip }, async () => {
	await withPage('<section><h2>Kaarten</h2><div class="cn-widget__loading"><span class="loading-icon" style="display:inline-block;width:20px;height:20px"></span></div></section>', async (page) => {
		await page.evaluate(() => setTimeout(() => { document.querySelector('.cn-widget__loading').outerHTML = '<ul><li><a href="#">Hoorzitting voorbereiden</a></li></ul>' }, 1200))
		assert.ok((await page.evaluate(loadingIndicators)).length > 0)
		assert.equal(await waitForLoaded(page, { timeout: 6000, still: 300 }), true)
		assert.equal(await page.evaluate(() => document.querySelectorAll('li').length), 1)
	})
	await withPage('<span class="loading-icon" style="display:inline-block;width:20px;height:20px"></span>', async (page) => {
		assert.equal(await waitForLoaded(page, { timeout: 600, still: 100 }), false)
	})
})

test('the measuring Chrome shows a native date-time input in Dutch (28-10-2026, 10:00), as the boards draw it', { skip: !chromium || !fs.existsSync(CHROME) ? 'no playwright or Chrome' : false }, async () => {
	const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox', '--lang=nl-NL'], env: browserEnv(process.env) })
	try {
		const page = await browser.newPage({ viewport: { width: 400, height: 80 } })
		await page.setContent('<input type="datetime-local" value="2026-10-28T10:00" style="font:16px sans-serif;width:300px">')
		const order = await page.evaluate(() => new Intl.DateTimeFormat().resolvedOptions().locale)
		assert.match(order, /^nl/)
	} finally {
		await browser.close()
	}
})

test('a status line naming what is still loading keeps the wait going; another status line does not', { skip }, async () => {
	await withPage('<section><h2>Gerelateerd</h2><ul><li>Klantcontact</li></ul><p class="cn-related-objects-widget__section-status" data-testid="cn-related-pending" role="status">Nog aan het laden: Objecten</p></section><p role="status">3 resultaten</p>', async (page) => {
		assert.deepEqual(await page.evaluate(loadingIndicators), ['cn-related-objects-widget__section-status "Nog aan het laden: Objecten"'])
		await page.evaluate(() => setTimeout(() => document.querySelector('[data-testid="cn-related-pending"]').remove(), 1000))
		assert.equal(await waitForLoaded(page, { timeout: 6000, still: 300 }), true)
	})
	await withPage('<p role="status">Still loading: Files</p>', async (page) => {
		assert.equal((await page.evaluate(loadingIndicators)).length, 1)
	})
})

test('a map widget whose Leaflet has not loaded into its mount point yet keeps the wait going', { skip }, async () => {
	await withPage('<section><h2>Locaties</h2><div class="cn-map-widget"><div class="cn-map-widget__leaflet cn-map-widget__leaflet--captioned" style="width:344px;height:200px;background:#edeff2"></div></div></section>', async (page) => {
		assert.deepEqual(await page.evaluate(loadingIndicators), ['cn-map-widget__leaflet'])
		await page.evaluate(() => setTimeout(() => document.querySelector('.cn-map-widget__leaflet').classList.add('leaflet-container'), 1000))
		assert.equal(await waitForLoaded(page, { timeout: 6000, still: 300 }), true)
	})
	// Leaflet's own panes are no mount points.
	await withPage('<div class="leaflet-container" style="width:300px;height:200px"><div class="leaflet-pane leaflet-map-pane" style="width:10px;height:10px"></div></div>', async (page) => {
		assert.deepEqual(await page.evaluate(loadingIndicators), [])
	})
	// A mount point Leaflet drew its map into (a child container with the attribution) is loaded.
	await withPage('<div class="cn-map-widget"><div class="cn-map-widget__leaflet" style="width:344px;height:200px"><div class="leaflet-container" style="width:344px;height:200px"><div class="leaflet-control-attribution" style="width:200px;height:16px">Leaflet | © OpenStreetMap contributors</div></div></div></div>', async (page) => {
		assert.deepEqual(await page.evaluate(loadingIndicators), [])
	})
})

test('an avatar that has not loaded its picture yet (NcAvatar\'s empty span) keeps the wait going', { skip }, async () => {
	const avatar = (inner) => `<span class="avatardiv popovermenu-wrapper" style="--avatar-size:32px;display:inline-block;width:32px;height:32px;border-radius:50%">${inner}</span>`
	await withPage(`<ul><li>${avatar('<!---->')} Hanneke de Boer</li></ul>`, async (page) => {
		assert.deepEqual(await page.evaluate(loadingIndicators), ['avatardiv'])
		await page.evaluate(() => setTimeout(() => { document.querySelector('.avatardiv').innerHTML = '<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="32" height="32" alt="">' }, 1000))
		assert.equal(await waitForLoaded(page, { timeout: 6000, still: 300 }), true)
	})
	// An avatar with its picture, its initials or an icon is loaded.
	await withPage(avatar('<img src="data:image/gif;base64,R0lGODlhAQABAAAAACw=" width="32" height="32" alt="">') + avatar('<span class="avatardiv__initials-wrapper"><span class="avatardiv__initials">Z</span></span>') + avatar('<span class="avatar-class-icon icon-group" style="display:block;width:32px;height:32px"></span>'), async (page) => {
		assert.deepEqual(await page.evaluate(loadingIndicators), [])
	})
})

test('a step that fails once is tried once more, and a second failure is thrown', async () => {
	let n = 0
	const seen = []
	assert.equal(await retryOnce(async () => { if (++n === 1) throw new Error('timeout'); return 'in' }, (e) => seen.push(e.message)), 'in')
	assert.deepEqual(seen, ['timeout'])
	n = 0
	await assert.rejects(retryOnce(async () => { n++; throw new Error(`down ${n}`) }), /down 2/)
	assert.equal(n, 2)
})

test('a sign-in form left after the steps replays them once', async () => {
	let looks = 0
	let replays = 0
	const told = []
	const forms = async () => (++looks === 1 ? ['user'] : [])
	assert.deepEqual(await signInFormsAfterReplay(forms, async () => { replays++ }, (m) => told.push(m)), [])
	assert.equal(replays, 1)
	assert.equal(told.length, 1)
	// Signed in at the first look: nothing replayed.
	replays = 0
	assert.deepEqual(await signInFormsAfterReplay(async () => [], async () => { replays++ }), [])
	assert.equal(replays, 0)
	// No steps to replay, or a sign-in that fails twice: the form is returned, so the row still fails.
	assert.deepEqual(await signInFormsAfterReplay(async () => ['user'], null), ['user'])
	replays = 0
	assert.deepEqual(await signInFormsAfterReplay(async () => ['user'], async () => { replays++ }), ['user'])
	assert.equal(replays, 1)
})

test('crops are taken in chunks, in order', () => {
	assert.deepEqual(chunks([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]])
	assert.deepEqual(chunks([], 2), [])
})

test('a select whose list closed on a pick is left; an open one keeps its focus', { skip }, async () => {
	await withPage('<div class="v-select" id="a"><input id="ia"></div><div class="v-select vs--open" id="b"><input id="ib"></div>', async (page) => {
		await page.focus('#ia')
		assert.equal(await leaveClosedSelect(page), true)
		assert.equal(await page.evaluate(() => document.activeElement.id), '')
		await page.focus('#ib')
		assert.equal(await leaveClosedSelect(page), false)
		assert.equal(await page.evaluate(() => document.activeElement.id), 'ib')
	})
})

test('a colour is read once its transition has ended; a spinner turning for ever is not waited for', { skip }, async () => {
	await withPage('<style>@keyframes s{to{transform:rotate(360deg)}}</style><span style="display:inline-block;width:10px;height:10px;animation:s 1s linear infinite"></span><button id="b" style="background:rgb(243,108,33);transition:background-color 800ms linear">buildiq</button>', async (page) => {
		await page.evaluate(() => { document.getElementById('b').style.backgroundColor = 'rgb(198, 78, 11)' })
		await page.waitForTimeout(100)
		const start = Date.now()
		await waitForTransitions(page, 3000)
		assert.ok(Date.now() - start < 2500, 'waited on the endless spinner')
		assert.equal(await page.evaluate(() => getComputedStyle(document.getElementById('b')).backgroundColor), 'rgb(198, 78, 11)')
	})
})


test('takes the keyboard focus rings off a focused field and its wrapper, and keeps every other shadow', { skip }, async () => {
	const css = '<style>.wrap:focus-within{outline:2px solid #1b1c1d} input:focus-visible{outline:2px solid #3669a5;box-shadow:0 0 0 2px #3669a5, 0 0 0 4px #fff, 0 4px 8px rgba(0,0,0,0.3)} .card{box-shadow:0 0 0 1px #ccc, 0 12px 40px rgba(0,0,0,0.28)} .edge{box-shadow:0 0 0 1px #3669a5}</style>'
	const body = `${css}<div class="card" style="padding:20px"><div class="wrap"><input class="edge" type="text"></div></div>`
	await withPage(body, async (page) => {
		await page.focus('input')
		assert.equal(await page.evaluate(focusRingsOff), 2)
		const look = await page.evaluate(() => Object.fromEntries(['.wrap', 'input', '.card'].map((s) => { const cs = getComputedStyle(document.querySelector(s)); return [s, [cs.outlineStyle, cs.boxShadow]] })))
		assert.deepEqual(look['.wrap'][0], 'none')
		assert.deepEqual(look.input, ['none', 'rgba(0, 0, 0, 0.3) 0px 4px 8px 0px'])
		assert.deepEqual(look['.card'], ['none', 'rgb(204, 204, 204) 0px 0px 0px 1px, rgba(0, 0, 0, 0.28) 0px 12px 40px 0px'])
	})
	// Control: nothing focused, nothing is taken off, and a ring a field draws without focus stays.
	await withPage(`${css}<div class="wrap"><input class="edge" type="text"></div>`, async (page) => {
		assert.equal(await page.evaluate(focusRingsOff), 0)
		assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('input')).boxShadow), 'rgb(54, 105, 165) 0px 0px 0px 1px')
	})
})

test('an injection is off unless a file is named, and a flag without a file is refused', () => {
	const read = (f) => `contents of ${f}`
	assert.equal(readInjection({}, read), null)
	assert.equal(readInjection({ board: 'PtInvite', url: '/apps/portaliq' }, read), null)
	assert.deepEqual(readInjection({ 'inject-css': 'fix.css' }, read), { css: 'contents of fix.css', js: null, files: { css: 'fix.css' } })
	assert.deepEqual(readInjection({ 'inject-css': 'fix.css', 'inject-js': 'fix.js' }, read).files, { css: 'fix.css', js: 'fix.js' })
	assert.throws(() => readInjection({ 'inject-css': 'true' }, read), /--inject-css needs a file/)
})

test('lays the injected script and style sheet over the page, and leaves it alone without one', { skip }, async () => {
	const body = '<button class="b" style="padding: 0 14px">Annuleren</button>'
	await withPage(body, async (page) => {
		await applyInjection(page, null)
		assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.b')).paddingLeft), '14px')
		await applyInjection(page, { js: "document.querySelector('.b').classList.add('x')", css: '.b.x { padding: 0 16px !important }' })
		assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.b')).paddingLeft), '16px')
	})
})

test('a sign-in form is told apart from a change-password form and from a hidden one', { skip }, async () => {
	await withPage('<form id="a"><input name="user"><input type="password" name="password"><button>Inloggen</button></form>', async (page) => {
		assert.deepEqual(await page.evaluate(signInForms), ['user'])
	})
	await withPage('<div><label>E-mail <input type="email" id="mail"></label><div><input type="password"></div></div>', async (page) => {
		assert.deepEqual(await page.evaluate(signInForms), ['mail'])
	})
	await withPage('<form><input type="password" name="old"><input type="password" name="new"></form>', async (page) => {
		assert.deepEqual(await page.evaluate(signInForms), [])
	})
	await withPage('<form style="display:none"><input name="user"><input type="password"></form><h1>Goedemorgen, Fatima</h1>', async (page) => {
		assert.deepEqual(await page.evaluate(signInForms), [])
	})
})

test('loginFields picks the sign-in form on the page, Nextcloud first', async () => {
	const page = (present) => ({ locator: (selector) => ({ count: async () => (present.includes(selector) ? 1 : 0) }) })
	assert.deepEqual(await loginFields(page(['#user', LOGIN_FIELDS[1].user])), LOGIN_FIELDS[0])
	assert.deepEqual(await loginFields(page([LOGIN_FIELDS[1].user])), LOGIN_FIELDS[1])
	assert.deepEqual(await loginFields(page([])), LOGIN_FIELDS[0])
})
