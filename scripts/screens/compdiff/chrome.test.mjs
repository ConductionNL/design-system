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

test('a round count badge of avatar size on the bell is not the avatar', { skip }, async () => {
	const bar = HEADER.replace('height:18px;min-width:18px;border-radius:9px;background:#f90;font-size:11px">3', 'width:24px;height:24px;border-radius:12px;background:#d52b1e;color:#fff;font-weight:700">4')
	const r = await measure(bar)
	const parts = Object.fromEntries(r.components.filter((c) => c.role === 'chrome').map((c) => [c.title, c]))
	assert.equal(parts['header: avatar'].props.w, 36)
	assert.equal(parts['header: avatar'].props.background, 'rgb(0, 51, 102)')
	assert.equal(parts['header: user role'].props.fontSize, 13)
	assert.equal(parts['header: icon button Meldingen'].props.badge, 'count')
})

test('a square avatar the set names an avatar is the avatar, with the menu button laid over its chip', { skip }, async () => {
	const chip = '<nav style="position:relative"><span class="thematiq-user-chip" aria-hidden="true" style="display:flex;align-items:center;gap:10px"><span class="thematiq-user-chip__avatar" style="width:38px;height:38px;border-radius:12.5%;background:#ffe600;color:#020434;display:flex;align-items:center;justify-content:center;font-weight:700">YA</span><span><strong style="display:block">Youssef Achahbar</strong><span style="font-size:12px">Projectleider</span></span></span><button aria-label="Instellingenmenu" style="position:absolute;inset:0;border:0;background:none"></button></nav>'
	const bar = HEADER.replace(/<button aria-label="Menu van Anna"[\s\S]*?<\/button>\n/, `${chip}\n`)
	const r = await measure(bar)
	const parts = Object.fromEntries(r.components.filter((c) => c.role === 'chrome').map((c) => [c.title, c]))
	assert.equal(parts['header: avatar'].props.w, 38)
	assert.equal(parts['header: avatar'].props.background, 'rgb(255, 230, 0)')
	assert.equal(parts['header: user name'].props.fontWeight, 700)
	assert.equal(parts['header: user role'].props.fontSize, 12)
	// The stretched menu button is the user menu, not an extra icon button.
	assert.equal(parts['header: icon button Instellingenmenu'], undefined)
})

test('a square picture that is not named an avatar is still not the avatar', { skip }, async () => {
	const bar = HEADER.replace('width:36px;height:36px;border-radius:18px;', 'width:36px;height:36px;border-radius:4px;')
	const r = await measure(bar)
	const parts = Object.fromEntries(r.components.filter((c) => c.role === 'chrome').map((c) => [c.title, c]))
	assert.equal(parts['header: avatar'], undefined)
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
	assert.match(active.count.text, /^[0-9]+$/)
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

test('a tile ground that paints its glyph through ::before measures the glyph, not the ground', { skip }, async () => {
	const css = `<style>.circle{display:flex;align-items:center;justify-content:center;width:44px;height:44px;background:#e3e3fd;color:#000091}.circle::before{content:'';width:26px;height:26px;background-color:currentcolor;-webkit-mask:url('data:image/gif;base64,R0lGODlhAQABAAAAACw=') center/contain no-repeat;mask:url('data:image/gif;base64,R0lGODlhAQABAAAAACw=') center/contain no-repeat}</style>`
	const tile = (t) => `<a href="#" role="menuitem" style="display:flex;flex-direction:column;align-items:center;padding-top:15px;height:132px;border:1px solid #ddd"><span class="app-item__circle circle"></span><span class="app-item__icon" style="display:none"></span><span>${t}</span></a>`
	const r = await measure(`${css}<div role="menu" aria-label="Apps" style="position:absolute;left:200px;top:80px;width:760px;padding:20px;background:#fff;box-shadow:0 7px 14px rgba(0,0,0,.3)">
		<h2>Apps</h2><div class="app-menu__grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">${['Zaken', 'Klanten', 'Bestanden', 'Agenda', 'Mail'].map(tile).join('')}</div></div>`)
	const zaken = r.components.find((c) => c.title === 'appmenu: tile Zaken')?.props
	assert.ok(zaken, r.components.map((c) => c.title).join(', '))
	assert.equal(zaken.iconSize, 26)
	assert.equal(zaken.iconTop, 25)
	assert.equal(zaken.iconColor, 'rgb(0, 0, 145)')
	assert.equal(zaken.iconGround.size, 44)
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

test('a part another layer is painted over is not measured: the board part is missing on live', { skip }, async () => {
	// A navigation footer laid over the last items (saved views under "Hulp"): the items are laid out, not seen.
	const footer = '<div style="position:absolute;left:0;bottom:0;width:264px;height:300px;background:#fff;z-index:2"><a href="#" style="display:block;height:42px">Hulp en uitleg</a></div>'
	const b = await measure(NAV('Werkvoorraad'))
	const l = await measure(NAV('Werkvoorraad').replace('</nav>', `${footer}</nav>`).replace('height:800px', 'height:420px'))
	const live = l.components.filter((c) => c.role === 'chrome').map((c) => c.title)
	assert.ok(live.includes('nav: item Mijn werk'), live.join(', '))
	assert.ok(!live.includes('nav: item Alle zaken'), live.join(', '))
	const { missing } = pairComponents(b.components, l.components, 900)
	assert.ok(missing.some((c) => c.title === 'nav: item Alle zaken'), missing.map((c) => c.title).join(', '))
})

test('a see-through layer over a part does not hide it', { skip }, async () => {
	const scrim = '<div style="position:fixed;inset:0;background:rgba(0,0,0,0.5);z-index:5"></div>'
	const r = await measure(NAV('Werkvoorraad') + scrim)
	assert.ok(r.components.some((c) => c.title === 'nav: item Alle zaken'))
})

test('a modal menu hides nothing outside its own box unless its backdrop is solid', { skip }, async () => {
	// A menu opened as a modal dialog (OpenProject's app menu): outside its box the browser hit-tests its ::backdrop as the
	// dialog itself, so the dialog's own ground must not count there.
	const menu = (backdrop) => `<style>#m::backdrop { background: ${backdrop} }</style><dialog id="m" style="background:#fff;margin:100px 0 0 600px;width:300px;height:200px">Alle apps</dialog><script>document.getElementById('m').showModal()</script>`
	const seeThrough = await measure(NAV('Werkvoorraad') + menu('rgba(0, 0, 0, 0.1)'))
	assert.ok(seeThrough.components.some((c) => c.title === 'nav: item Alle zaken'), seeThrough.components.map((c) => c.title).join(', '))
	const solidGround = await measure(NAV('Werkvoorraad') + menu('#fff'))
	assert.ok(!solidGround.components.some((c) => c.title === 'nav: item Alle zaken'))
})

// The bell's count and the divider before the user menu, drawn by CSS as thematiq does (header-workplace.css, kvk.css).
const PSEUDO_BAR = `<style>
	.bell { position: relative; width: 44px; height: 44px; border: 0; background: none }
	.bell[data-count]::after { content: attr(data-count); position: absolute; top: 6px; right: 6px; min-width: 18px; padding: 0 5px; box-sizing: border-box; height: 18px; line-height: 18px; border-radius: 9px; background: #f90; color: #343434; font-size: 11px; font-weight: 700 }
	.bell.unread:not([data-count])::after { content: ''; position: absolute; top: 9px; right: 10px; width: 9px; height: 9px; border-radius: 5px; background: #a48 }
	.end { display: flex; align-items: center }
	.end > .last { display: flex; align-items: center }
	.end > .last::after { content: ''; flex: none; width: 1px; height: 28px; margin-inline: 12px 6px; background-color: #d9d9d9 }
</style>
<header style="height:68px;display:flex;align-items:center;justify-content:space-between;padding:0 20px;background:#fff">
	<a href="#" style="display:flex;align-items:center;gap:12px"><img alt="Logo" style="width:88px;height:24px;background:#036" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="><strong>Dossiq</strong></a>
	<div class="end"><div class="last"><button class="bell BELL" aria-label="Meldingen">${icon}</button></div>
	<button aria-label="Instellingenmenu" style="border:0;background:none;padding:0"><span style="display:block;width:36px;height:36px;border-radius:18px;background:#036;color:#fff">SV</span></button></div>
</header>`

test('a count drawn by CSS on the bell (::after with attr()) is a count badge', { skip }, async () => {
	const r = await measure(PSEUDO_BAR.replace('bell BELL"', 'bell" data-count="3"'))
	const bell = r.components.find((c) => c.title === 'header: icon button Meldingen')
	assert.ok(bell, r.components.map((c) => c.title).join(', '))
	assert.equal(bell.props.badge, 'count')
	assert.equal(bell.props.count.h, 18)
	assert.equal(bell.props.count.background, 'rgb(255, 153, 0)')
	assert.equal(bell.props.count.fontWeight, 700)
	assert.equal(bell.props.count.text, '3')
	const dot = await measure(PSEUDO_BAR.replace('bell BELL"', 'bell unread"'))
	assert.equal(dot.components.find((c) => c.title === 'header: icon button Meldingen').props.badge, 'dot')
	const none = await measure(PSEUDO_BAR.replace('bell BELL"', 'bell"'))
	assert.equal(none.components.find((c) => c.title === 'header: icon button Meldingen').props.badge, 'absent')
})

test('a divider drawn by ::after is a separator, at the place it is drawn', { skip }, async () => {
	const r = await measure(PSEUDO_BAR.replace('bell BELL"', 'bell"'))
	const sep = r.components.find((c) => c.part === 'header: separator')
	assert.ok(sep, r.components.map((c) => c.title).join(', '))
	const bell = r.components.find((c) => c.title === 'header: icon button Meldingen')
	assert.equal(sep.props.h, 28)
	assert.equal(sep.rect.w, 1)
	assert.equal(sep.rect.x, bell.rect.x + bell.rect.w + 12)
	assert.equal(sep.rect.y, 20)
})

// A menu dropped from a bar control (a create menu) is measured with the bar: its panel and each item, by label.
const DROP = (open, radius = 8) => `<header style="height:68px;display:flex;align-items:center;gap:16px;padding:0 20px;border-bottom:1px solid #d9d9d9;background:#fff">
	<span style="flex:1">Werkplek</span>
	<div style="position:relative"><button aria-label="Nieuw maken" aria-haspopup="menu" aria-expanded="${open}" aria-controls="drop" style="width:40px;height:40px;background:#a48;color:#fff;border:0">${icon}</button>
	<div id="drop" role="menu" ${open ? '' : 'hidden'} style="position:absolute;right:0;top:52px;min-width:260px;padding:8px;background:#fff;border:1px solid #d9d9d9;border-radius:${radius}px;box-shadow:0 8px 24px rgba(0,0,0,.12)">
		${['Nieuwe zaak', 'Nieuwe e-mail', 'Nieuw document'].map((t) => `<button role="menuitem" style="display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:0 10px;border:0;background:none;font-size:15px"><span style="width:32px;height:32px;background:#e6f2f5;display:flex;align-items:center;justify-content:center">${icon}</span>${t}</button>`).join('')}
	</div></div>
</header>`

test('a menu dropped from the bar is measured part by part', { skip }, async () => {
	const r = await measure(DROP(true), ['header'])
	const parts = Object.fromEntries(r.components.filter((c) => c.role === 'chrome').map((c) => [c.title, c]))
	for (const t of ['header: menu', 'header: menu item Nieuwe zaak', 'header: menu item Nieuwe e-mail', 'header: menu item Nieuw document', 'header: icon button Nieuw maken']) assert.ok(parts[t], `${t} in ${Object.keys(parts).join(', ')}`)
	assert.equal(parts['header: menu'].props.borderRadius, 8)
	assert.equal(parts['header: menu'].props.alignRight, 0)
	assert.equal(parts['header: menu item Nieuwe zaak'].props.h, 44)
	assert.equal(parts['header: menu item Nieuwe zaak'].props.iconGround.size, 32)
	// Its items are not measured again as cards or elements.
	assert.equal(r.components.filter((c) => c.role !== 'chrome' && /Nieuwe zaak/.test(c.title || '')).length, 0)
	// Closed, there is no menu.
	const closed = await measure(DROP(false), ['header'])
	assert.equal(closed.components.filter((c) => /^header: menu/.test(c.part || '')).length, 0)
})

test('a dropped menu pairs with its counterpart and flags a different frame', { skip }, async () => {
	const b = await measure(DROP(true, 8), ['header'])
	const l = await measure(DROP(true, 12), ['header'])
	const { pairs } = pairComponents(b.components, l.components, 900)
	const menu = pairs.find((p) => p.board.part === 'header: menu')
	assert.ok(menu, 'menu paired')
	assert.ok(compareProps(menu.board, menu.live).find((x) => x.prop === 'props.borderRadius').flag)
	assert.equal(pairs.filter((p) => p.board.part === 'header: menu item').length, 3)
})

// An outline glyph (a stroked line icon, 1.6 wide) against a filled one (a solid folder, Material style).
const OUTLINE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 6h18v12H3zM3 7l9 6 9-6"/></svg>'
const FILLED = '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M10,4H4C2.89,4 2,4.89 2,6V18A2,2 0 0,0 4,20H20A2,2 0 0,0 22,18V8C22,6.89 21.1,6 20,6H12L10,4Z"/></svg>'
const STYLED = (glyph) => `<header style="height:68px;display:flex;align-items:center;gap:16px;padding:0 20px;border-bottom:1px solid #d9d9d9;background:#fff">
	<span style="flex:1">Werkplek</span>
	<div style="position:relative"><button aria-label="Nieuw maken" aria-haspopup="menu" aria-expanded="true" aria-controls="drop" style="width:40px;height:40px;border:0">${icon}</button>
	<div id="drop" role="menu" style="position:absolute;right:0;top:52px;min-width:260px;padding:8px;background:#fff;border:1px solid #d9d9d9">
		<button role="menuitem" style="display:flex;align-items:center;gap:12px;width:100%;min-height:44px;padding:0 10px;border:0;background:none;font-size:15px">${glyph}Nieuwe map</button>
	</div></div>
</header>`

test('an icon drawn in outline against one drawn filled is another icon style', { skip }, async () => {
	const b = await measure(STYLED(OUTLINE), ['header'])
	const l = await measure(STYLED(FILLED), ['header'])
	const item = (r) => r.components.find((c) => c.title === 'header: menu item Nieuwe map')
	assert.equal(item(b).props.iconStyle, 'outline')
	assert.equal(item(l).props.iconStyle, 'filled')
	const row = compareProps(item(b), item(l)).find((x) => x.prop === 'props.iconStyle')
	assert.equal(row.flag, 'style')
	const same = await measure(STYLED(OUTLINE), ['header'])
	assert.equal(compareProps(item(b), item(same)).find((x) => x.prop === 'props.iconStyle').flag, null)
})

test('a bare search input deep inside a pill that draws it is measured as the pill', { skip }, async () => {
	// OpenProject's header search: a transparent 18px input five levels inside a 44px round white pill on a blue bar.
	const input = '<input type="search" aria-label="Search" style="width:100%;height:18px;border:0;outline:0;background:transparent;padding:0;font-size:15px">'
	const nest = (n) => (n === 0 ? input : `<div style="flex:1;display:flex;align-items:center">${nest(n - 1)}</div>`)
	const bar = `<header style="height:68px;display:flex;align-items:center;gap:16px;padding:0 20px;background:#1b3a75">
	<a href="#" style="display:flex;align-items:center"><img alt="Logo" style="width:88px;height:24px;background:#fff" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="></a>
	<div style="width:560px;height:44px;box-sizing:border-box;padding:0 16px 0 42px;border-radius:22px;background:#fff;display:flex;align-items:center">${nest(4)}</div>
</header>`
	const r = await measure(bar)
	const search = r.components.find((c) => c.role === 'chrome' && c.title === 'header: search')
	assert.ok(search, JSON.stringify(r.components.map((c) => c.title)))
	assert.equal(search.props.h, 44)
	assert.equal(search.props.w, 560)
	assert.equal(search.props.borderRadius, 22)
	assert.equal(search.props.background, 'rgb(255, 255, 255)')
	assert.equal(search.props.textInsetLeft, 42)
	// A field with its own border keeps being measured as itself, not as the bar around it.
	const own = (await measure(HEADER)).components.find((c) => c.title === 'header: search')
	assert.equal(own.props.h, 40)
})
