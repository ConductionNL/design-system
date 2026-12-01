// node --test scripts/screens/compdiff/chrome.test.mjs
// Needs a playwright package (PLAYWRIGHT_MODULE) and Chrome (CHROME); the browser tests skip without them.
// compdiff --chrome measures the chrome part by part: the top bar's logo, app name, pinned links, search, buttons and
// avatar, the navigation's create button, items and captions, and the app menu's tiles. Parts pair within their part.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { parseColour } from './colour.mjs'
import { compareProps, pairComponents } from './compare.mjs'

const require = createRequire(import.meta.url)
const HERE = path.dirname(fileURLToPath(import.meta.url))
const EXTRACT = `${parseColour.toString()}\n` + fs.readFileSync(path.join(HERE, 'chrome.js'), 'utf8') + '\n' + fs.readFileSync(path.join(HERE, 'extract.js'), 'utf8')
const CHROME = process.env.CHROME || '/opt/google/chrome/chrome'
let chromium = null
try {
	chromium = require(process.env.PLAYWRIGHT_MODULE || 'playwright').chromium
} catch {
	chromium = null
}
const skip = !chromium || !fs.existsSync(CHROME) ? 'no playwright or Chrome' : false

async function measure(body, chrome = true) {
	const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] })
	try {
		const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
		await page.setContent(`<!doctype html><html><body style="margin:0;font:14px sans-serif">${body}</body></html>`)
		await page.evaluate((c) => { window.__compdiffChrome = c }, chrome)
		await page.addScriptTag({ content: EXTRACT })
		return await page.evaluate(() => window.__compdiffExtract())
	} finally {
		await browser.close()
	}
}

const icon = '<svg width="20" height="20" viewBox="0 0 20 20"><path d="M0 0h20v20H0z" fill="currentColor"/></svg>'
const HEADER = `<header style="height:68px;display:flex;align-items:center;gap:16px;padding:0 20px;border-bottom:1px solid #d9d9d9;background:#fff">
	<a href="#" style="display:flex;align-items:center;gap:12px;text-decoration:none"><img alt="Logo" style="width:88px;height:24px;background:#036" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="><span><span style="font-size:12px;display:block">Organisatie</span><strong style="font-size:18px">Werkplek</strong></span></a>
	<button aria-label="Alle apps" style="width:40px;height:40px;border:0;background:none">${icon}</button>
	<nav aria-label="Vastgezette apps"><a href="#" style="padding:0 12px;line-height:40px;display:inline-block">Intranet</a><a href="#" aria-current="page" style="padding:0 12px;line-height:40px;display:inline-block">Zaken</a></nav>
	<form role="search" style="flex:1"><input type="search" style="width:100%;height:40px;border:1px solid #bbb;border-radius:4px;padding-left:42px"></form>
	<button style="height:40px;background:#a48;color:#fff;border:0;border-radius:4px;padding:0 14px">Nieuwe zaak</button>
	<button aria-label="Meldingen, 3 nieuw" style="position:relative;width:44px;height:44px;border:0;background:none">${icon}<span style="position:absolute;top:6px;right:6px;height:18px;min-width:18px;border-radius:9px;background:#f90;font-size:11px">3</span></button>
	<button aria-label="Menu van Anna" style="display:flex;align-items:center;gap:10px;border:0;background:none"><span style="width:36px;height:36px;border-radius:18px;background:#036;color:#fff;display:flex;align-items:center;justify-content:center">AB</span><span><strong style="display:block">Anna de Boer</strong><span style="font-size:13px">Medewerker</span></span></button>
</header>`
const NAV = (active, items = ['Mijn werk', 'Werkvoorraad', 'Alle zaken']) => `<nav aria-label="App" style="position:absolute;left:0;top:69px;width:264px;height:800px;background:#fff;border-right:1px solid #d9d9d9;padding:20px 14px;box-sizing:border-box">
	<a href="#" style="display:flex;height:42px;align-items:center;justify-content:center;background:#a48;color:#fff;border-radius:4px">${icon}Nieuwe zaak</a>
	<span style="display:block;font-size:12px;text-transform:uppercase;padding:16px 10px 6px">Zaken</span>
	${items.map((t) => `<a href="#" ${t === active ? 'aria-current="page" style="background:#e6f2f5;box-shadow:inset 3px 0 0 #00526e;' : 'style="'}display:flex;align-items:center;gap:12px;height:42px;padding:0 10px">${icon}<span style="flex:1">${t}</span>${t === 'Werkvoorraad' ? '<span style="background:#f90;border-radius:11px;height:22px;min-width:22px;font-size:12px">42</span>' : ''}</a>`).join('')}
</nav>`

test('the top bar is measured part by part, by role', { skip }, async () => {
	const r = await measure(HEADER)
	const parts = Object.fromEntries(r.components.filter((c) => c.role === 'chrome').map((c) => [c.title, c]))
	for (const t of ['header: bar', 'header: logo', 'header: organisation', 'header: app name', 'header: search', 'header: avatar', 'header: user name', 'header: user role', 'header: app link Intranet', 'header: app link Zaken', 'header: button Nieuwe zaak', 'header: icon button Alle apps', 'header: icon button Meldingen']) assert.ok(parts[t], `${t} in ${Object.keys(parts).join(', ')}`)
	assert.equal(parts['header: app link Zaken'].props.current, true)
	assert.equal(parts['header: icon button Meldingen'].props.badge, 'count')
	assert.ok(parts['header: search'].props.textInsetLeft > 30)
	// The parts are not measured a second time as elements.
	assert.equal(r.elements.length, 0)
})

test('without --chrome the top bar stays out of scope', { skip }, async () => {
	const r = await measure(HEADER, false)
	assert.equal(r.components.filter((c) => c.role === 'chrome').length, 0)
})

test('the navigation is measured as a create button, items with their state and captions', { skip }, async () => {
	const r = await measure(NAV('Werkvoorraad'))
	const parts = Object.fromEntries(r.components.filter((c) => c.role === 'chrome').map((c) => [c.title, c]))
	assert.ok(parts['nav: create button Nieuwe zaak'], Object.keys(parts).join(', '))
	assert.ok(parts['nav: caption Zaken'])
	const active = parts['nav: item Werkvoorraad'].props
	assert.equal(active.current, true)
	assert.equal(active.accent.width, 3)
	assert.equal(active.badge, 'count')
	assert.equal(parts['nav: item Mijn werk'].props.current, false)
})

test('a different active item and a missing item are flagged', { skip }, async () => {
	const b = await measure(NAV('Werkvoorraad'))
	const l = await measure(NAV('Mijn werk', ['Mijn werk', 'Werkvoorraad']))
	const { pairs, missing } = pairComponents(b.components, l.components, 900)
	assert.deepEqual(missing.map((c) => c.title), ['nav: item Alle zaken'])
	const item = pairs.find((p) => p.board.title === 'nav: item Werkvoorraad')
	const rows = compareProps(item.board, item.live)
	assert.equal(rows.find((x) => x.prop === 'props.current').flag, 'state')
	assert.ok(rows.find((x) => x.prop === 'props.background').flag)
})

test('chrome parts pair within their part: items by label, icon buttons in order', () => {
	const part = (p, label, x) => ({ role: 'chrome', part: p, label, title: label ? `${p} ${label}` : p, rect: { x, y: 10, w: 40, h: 40 }, props: {} })
	const board = [part('nav: item', 'Mijn werk', 0), part('nav: item', 'Taken', 0), part('header: icon button', 'Meldingen', 900), part('header: icon button', 'Contacten', 950)]
	const live = [part('nav: item', 'Mijn werk', 0), part('nav: item', 'Werkbord', 0), part('header: icon button', 'Notifications', 900), part('header: icon button', 'Contacts', 950)]
	const { pairs, missing, extra } = pairComponents(board, live, 900)
	assert.deepEqual(pairs.map((p) => `${p.board.label}=${p.live.label}`).sort(), ['Contacten=Contacts', 'Meldingen=Notifications', 'Mijn werk=Mijn werk'])
	assert.deepEqual(missing.map((c) => c.label), ['Taken'])
	assert.deepEqual(extra.map((c) => c.label), ['Werkbord'])
})

test('a live bar: a logo drawn as a background, an aria-hidden user chip under its menu button, a search button', { skip }, async () => {
	const r = await measure(`<style>.brand::before{content:"";display:block;width:88px;height:24px;background:url("data:image/gif;base64,R0lGODlhAQABAAAAACw=")}</style>
	<header id="header" style="height:75px;display:flex;align-items:center;gap:12px;padding:0 20px;background:#fff">
		<a class="brand" href="#" style="display:flex;align-items:center;gap:10px"><span><span style="display:block;font-size:13px">KVK</span><strong>Dossiq</strong></span></a>
		<button aria-label="Apps-menu openen" style="width:40px;height:40px;border:0;background:none"><span class="material-design-icon" style="display:block;width:20px;height:20px;background:#036;-webkit-mask:url('data:image/gif;base64,R0lGODlhAQABAAAAACw=')"></span></button>
		<button style="width:560px;height:44px;border:0;border-radius:22px;background:#eee;margin-left:auto"><span style="padding-left:30px">Zoek zaken</span></button>
		<nav style="position:relative;width:200px;height:48px"><span aria-hidden="true" style="display:flex;align-items:center;gap:10px"><span style="width:36px;height:36px;border-radius:18px;background:#036;color:#fff">SV</span><strong>Sanne Verhoeven</strong></span>
			<button aria-label="Instellingenmenu" style="position:absolute;inset:0;opacity:0"><img alt="" style="width:32px;height:32px;border-radius:50%"></button></nav>
	</header>`)
	const parts = Object.fromEntries(r.components.filter((c) => c.role === 'chrome').map((c) => [c.title, c]))
	for (const t of ['header: logo', 'header: organisation', 'header: app name', 'header: avatar', 'header: user name', 'header: search', 'header: icon button Apps-menu openen']) assert.ok(parts[t], `${t} in ${Object.keys(parts).join(', ')}`)
	assert.equal(parts['header: logo'].props.w, 88)
	assert.equal(parts['header: icon button Apps-menu openen'].props.iconColor, 'rgb(0, 51, 102)')
	assert.equal(parts['header: icon button Instellingenmenu'], undefined)
})

test('a chrome area the board does not draw is not extra on live', () => {
	const part = (p, label) => ({ role: 'chrome', part: p, label, title: `${p} ${label}`, rect: { x: 0, y: 0, w: 40, h: 40 }, props: {} })
	const { missing, extra } = pairComponents([part('header: icon button', 'Apps'), part('appmenu: tile', 'Zaken')], [part('header: icon button', 'Apps'), part('nav: item', 'Taken')], 900)
	assert.deepEqual(missing.map((c) => c.title), ['appmenu: tile Zaken'])
	assert.deepEqual(extra, [])
})

test('the app menu is the framed panel around the tile grid, and is not a card as well', { skip }, async () => {
	const tile = (t) => `<a href="#" role="menuitem" style="display:flex;flex-direction:column;align-items:center;height:112px;border:1px solid #ddd;border-radius:8px"><span style="width:44px;height:44px;border-radius:50%;background:#eef"><img style="width:28px;height:28px"></span><span>${t}</span></a>`
	const r = await measure(`<div class="popper" style="position:absolute;left:200px;top:80px;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.2);border-radius:8px"><div role="menu" aria-label="Apps" style="width:760px;padding:20px;background:#fff;box-shadow:0 7px 14px rgba(0,0,0,.3);border-radius:8px">
		<h2>Apps</h2><div class="app-menu__grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">${['Zaken', 'Klanten', 'Bestanden', 'Agenda', 'Mail'].map(tile).join('')}</div></div></div>`)
	const parts = r.components.filter((c) => c.role === 'chrome')
	const panel = parts.find((c) => c.part === 'appmenu: panel')
	assert.equal(panel.props.boxShadow, 'shadow')
	assert.equal(parts.filter((c) => c.part === 'appmenu: tile').length, 5)
	assert.equal(parts.find((c) => c.title === 'appmenu: tile Zaken').props.iconGround.size, 44)
	assert.equal(r.components.filter((c) => c.role === 'card').length, 0)
})

test('a tile name with screen-reader-only text: the hidden span is neither the name nor the description', { skip }, async () => {
	const sr = 'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap'
	const tile = (t, ext) => `<a href="#" role="menuitem" style="display:flex;flex-direction:column;align-items:center;height:112px;border:1px solid #ddd"><span style="width:44px;height:44px;border-radius:50%;background:#eef"><img style="width:28px;height:28px"></span><span style="font-size:15px;font-weight:500">${t}${ext ? `<span style="${sr}"> (opent in een nieuw tabblad)</span>` : ''}</span><span style="font-size:12px;color:#757575">Omschrijving</span></a>`
	const r = await measure(`<div role="menu" aria-label="Apps" style="position:absolute;left:200px;top:80px;width:760px;padding:20px;background:#fff;box-shadow:0 7px 14px rgba(0,0,0,.3)"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">${['Zaken', 'Klanten', 'Register', 'Agenda', 'Mail'].map((t, i) => tile(t, i === 2)).join('')}</div></div>`)
	const t = r.components.find((c) => c.title === 'appmenu: tile Register')
	assert.ok(t, r.components.map((c) => c.title).join(', '))
	assert.equal(t.props.description.fontSize, 12)
})

test('--chrome appmenu measures the menu, not the top bar it opens under', { skip }, async () => {
	const tile = (t) => `<a href="#" role="menuitem" style="display:flex;flex-direction:column;align-items:center;height:112px;border:1px solid #ddd"><span style="width:44px;height:44px;border-radius:50%;background:#eef"><img style="width:28px;height:28px"></span><span>${t}</span></a>`
	const r = await measure(`${HEADER}<div role="menu" aria-label="Apps" style="position:absolute;left:200px;top:80px;width:760px;padding:20px;background:#fff;box-shadow:0 7px 14px rgba(0,0,0,.3)"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">${['Zaken', 'Klanten', 'Bestanden', 'Agenda', 'Mail'].map(tile).join('')}</div></div>`, ['appmenu'])
	const parts = r.components.filter((c) => c.role === 'chrome')
	assert.ok(parts.length > 0)
	assert.deepEqual([...new Set(parts.map((c) => c.part.split(':')[0]))], ['appmenu'])
	assert.equal(r.components.filter((c) => c.rect && c.rect.y < 68).length, 0, 'the top bar is out of scope')
})
