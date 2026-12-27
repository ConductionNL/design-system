// node --test scripts/screens/compdiff/compare.test.mjs
// The pairing and comparison rules on hand-made measurements: every card of a deck pairs, and a border colour is only
// compared where both sides draw that border.
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { compareElement, compareProps, initialsOf, pairAcrossKinds, pairComponents, pairElements, positionReasons } from './compare.mjs'

const card = (title, y, record) => ({ role: 'card', title, rect: { x: 292, y, w: 800, h: 100 }, depth: 0, header: { fontSize: 18 }, ...(record ? { record } : {}) })

test('every card of a deck pairs, not only the first', () => {
	// The board draws the case page's main column as a deck of same-width siblings; live wraps each card on its own.
	const titles = ['Het verzoek', 'Zaakgegevens', 'Zaakplan', 'Termijn en betaling', 'Flows']
	const board = titles.map((t, i) => card(t, 400 + i * 120, { deck: 1, index: i, count: titles.length }))
	const live = titles.map((t, i) => card(t, 410 + i * 120))
	const { pairs, missing, extra } = pairComponents(board, live, 1400)
	assert.equal(pairs.length, 5)
	assert.deepEqual(extra, [])
	assert.deepEqual(missing, [])
})

test('cards past the first of a deck that find no counterpart are data, not missing or extra', () => {
	const deck = (n, y0, d) => Array.from({ length: n }, (_, i) => card(null, y0 + i * 110, { deck: d, index: i, count: n }))
	const { pairs, missing, extra } = pairComponents(deck(3, 300, 1), deck(6, 300, 1), 1400)
	assert.equal(pairs.length, 3)
	assert.deepEqual(missing, [])
	assert.deepEqual(extra, [])
})

test('a border colour on a zero-width border is not flagged', () => {
	const tb = (border, color) => ({ role: 'toolbar', title: 'toolbar', rect: { x: 0, y: 0, w: 800, h: 40 }, controlBorder: border, controlBorderColor: color })
	const rows = compareProps(tb(0, 'rgb(27, 28, 29)'), tb(1, 'rgb(228, 230, 234)'))
	assert.equal(rows.find((r) => r.prop === 'controlBorderColor').flag, null)
	assert.equal(rows.find((r) => r.prop === 'controlBorder').flag, 'border extra on live')
	const both = compareProps(tb(1, 'rgb(130, 138, 149)'), tb(1, 'rgb(228, 230, 234)'))
	assert.equal(both.find((r) => r.prop === 'controlBorderColor').flag, 'color')
	const c = (top, color) => ({ ...card('A', 0), props: { border: { top, right: top, bottom: top, left: top }, borderColor: color } })
	assert.equal(compareProps(c(0, 'rgb(0, 0, 0)'), c(0, 'rgb(255, 0, 0)')).find((r) => r.prop === 'props.borderColor').flag, null)
	assert.equal(compareProps(c(1, 'rgb(0, 0, 0)'), c(1, 'rgb(255, 0, 0)')).find((r) => r.prop === 'props.borderColor').flag, 'color')
})

test('a button in a deck card pairs by label with the same button outside a deck', () => {
	const el = (inControl) => ({ kind: 'button', label: 'Bewerken', inControl, container: 1, rect: { x: 900, y: 600, w: 90, h: 34 }, props: { h: 34 } })
	const { pairs } = pairElements([el('record card')], [el(null)], 1400)
	assert.equal(pairs.length, 1)
	assert.equal(pairs[0].by, 'label')
})

test('a pill paired with a button is told apart by radius and height, not by its kind as well', () => {
	const el = (kind, h, borderRadius) => ({ kind, props: { h, borderRadius, border: 0, background: 'rgb(255, 255, 255)', color: 'rgb(0, 0, 0)', fontSize: 14, fontWeight: 400, paddingLeft: 0, paddingRight: 0, icon: true, text: false, badge: false, gapNext: null } })
	const rows = compareElement(el('pill', 36, 18), el('button', 34, 8))
	assert.equal(rows.find((r) => r.prop === 'kind').flag, null)
	assert.equal(rows.find((r) => r.prop === 'borderRadius').flag, 'shape')
})

test('cards with different titles, or a titled and an untitled card far apart, do not pair by position', () => {
	const card = (title, y, h, x = 424, w = 592) => ({ role: 'dialog-card', title, rect: { x, y, w, h } })
	const grey = pairComponents([card(undefined, 1000, 59)], [card('Beoordeel eerst deze documenten.', 567, 208)], 1500)
	assert.equal(grey.pairs.length, 0)
	const choice = pairComponents([card('Daarna alleen lezen', 824, 95)], [card('Bewaring volgens het zaaktype', 770, 672, 440, 560)], 1500)
	assert.equal(choice.pairs.length, 0)
	const near = pairComponents([card(undefined, 300, 120)], [card('Zaakgegevens', 340, 160)], 1500)
	assert.equal(near.pairs.length, 1)
	const column = pairComponents([card('In behandeling19', 420, 772, 576, 268)], [card('Beoordeling ontvankelijkheid1', 468.5, 234, 576, 268)], 1500)
	assert.equal(column.pairs.length, 1)
})

test('a lone pager pairs with the lone pager, wherever the list above it ends', () => {
	const pager = (y) => ({ role: 'pager', title: 'pager', rect: { x: 293, y, w: 1118, h: 61 } })
	const r = pairComponents([pager(1084)], [pager(1646.5)], 1170)
	assert.equal(r.pairs.length, 1)
	assert.equal(r.missing.length + r.extra.length, 0)
})

test('page links pair in order inside the pager, and the page count is data', () => {
	const link = (label, x, inControl = 'pager') => ({ kind: 'button', label, inControl, container: 1, rect: { x, y: 1000, w: 36, h: 36 }, props: { h: 36, borderRadius: 8, background: 'rgb(255, 255, 255)', border: 1, fontSize: 14 } })
	const r = pairElements([link('1', 1186), link('2', 1226), link('3', 1268)], [link('1', 1037), link('2', 1077), link('3', 1119), link('4', 1161), link('13', 1268), { ...link('Open AI chat', 1340, null), props: { h: 60, borderRadius: 0, background: 'rgb(255, 255, 255)', border: 0, fontSize: 14 } }], 1170)
	const pagerPairs = r.pairs.filter((p) => p.by === 'pager')
	assert.deepEqual(pagerPairs.map((p) => [p.board.label, p.live.label]), [['1', '1'], ['2', '2'], ['3', '3']])
	assert.ok(!r.pairs.some((p) => p.live.label === 'Open AI chat'))
	assert.ok(!(r.extra || []).some((e) => e.inControl === 'pager'))
})

const pill = (label, x, y, h, extra = {}) => ({ kind: 'pill', label, inControl: null, interactive: false, container: 1, rect: { x, y, w: 80, h }, props: { h, borderRadius: h / 2, background: 'rgb(234, 240, 247)', border: 0, fontSize: 13 }, ...extra })

test('a chip does not pair with a count nested in another chip, nor the reverse', () => {
	const chip = pairElements([pill('Alle typen', 292, 318, 38, { interactive: true })], [pill('142', 345, 389, 16, { inControl: 'Alles' })], 1200)
	assert.equal(chip.pairs.length, 0)
	const count = pairElements([pill('11', 380, 329, 16, { inControl: 'Alle typen' })], [pill('Mijn zaken', 292, 380, 38, { interactive: true })], 1200)
	assert.equal(count.pairs.length, 0)
})

test('a status tag does not pair with the "Volgen" button, and a filter count not with a filter chip', () => {
	const status = pairElements([pill('In behandeling', 397, 158, 21)], [pill('Volgen', 292, 169, 28, { interactive: true })], 1200)
	assert.equal(status.pairs.length, 0)
	const filter = pairElements([pill('2', 1199, 198, 20, { inControl: 'Filter' })], [pill('Opgeschort', 1071, 184, 38, { interactive: true })], 1200)
	assert.equal(filter.pairs.length, 0)
	const remove = pairElements([pill('Filter Type: Woo-verzoek verwijderen', 1175, 300, 22, { interactive: true })], [pill('1 actief', 1199, 332, 20, { inControl: 'Filter' })], 1200)
	assert.equal(remove.pairs.length, 0)
})

test('a tag that repeats on every card pairs with the nearest one of the same label', () => {
	const tag = (x, y) => pill('Woo-verzoek', x, y, 21, { inControl: 'record card' })
	const r = pairElements([tag(603, 527), tag(319, 684)], [tag(319, 763), tag(319, 937), tag(603, 781)], 1500)
	const byBoardX = Object.fromEntries(r.pairs.map((p) => [p.board.rect.x, p.live.rect.x]))
	assert.deepEqual(byBoardX, { 603: 603, 319: 319 })
})

test('a native toggle is not compared on background', () => {
	const tog = (background, native) => ({ kind: 'toggle', props: { h: 13, borderRadius: 0, border: 0, background, color: 'rgb(0, 0, 0)', fontSize: 13, fontWeight: 400, paddingLeft: 0, paddingRight: 0, icon: false, text: false, badge: false, gapNext: null, native } })
	const rows = compareElement(tog('rgb(255, 255, 255)', true), tog('rgb(229, 229, 229)', true))
	assert.equal(rows.find((r) => r.prop === 'background').flag, null)
})

test('a chosen option\'s filled ground is compared, and a missing one is flagged', () => {
	const tog = (optionGround) => ({ kind: 'toggle', props: { h: 20, borderRadius: 10, border: 0, background: null, color: 'rgb(0, 0, 0)', fontSize: 14, fontWeight: 400, paddingLeft: 0, paddingRight: 0, icon: false, text: false, badge: false, gapNext: null, ...(optionGround ? { optionGround } : {}) } })
	const same = compareElement(tog('rgb(220, 230, 242)'), tog('rgb(221, 230, 242)'))
	assert.equal(same.find((r) => r.prop === 'optionGround').flag, null)
	assert.equal(compareElement(tog('rgb(220, 230, 242)'), tog(null)).find((r) => r.prop === 'optionGround').flag, 'option ground absent on live')
	assert.equal(compareElement(tog('rgb(220, 230, 242)'), tog('rgb(255, 230, 200)')).find((r) => r.prop === 'optionGround').flag, 'color')
	assert.equal(compareElement(tog(null), tog(null)).find((r) => r.prop === 'optionGround'), undefined)
})

test('buttons with different labels do not pair by position or group, unless they are per-row actions', () => {
	const button = (label, x, y) => ({ kind: 'button', label, inControl: null, container: 1, rect: { x, y, w: 160, h: 34 }, props: { h: 34, borderRadius: 8, background: 'rgb(255, 255, 255)', border: 1, fontSize: 14 } })
	const r = pairElements([button('Testen met een zaak', 900, 300), button('Opslaan', 1080, 300)], [button('Stappen automatisch ordenen', 905, 302), button('Bewaren', 1080, 400), button('Annuleren', 1080, 440)], 1200)
	assert.equal(r.pairs.length, 0, JSON.stringify(r.pairs.map((p) => [p.board.label, p.live.label])))
	const rows = (n, y0) => Array.from({ length: n }, (_, i) => button(`Acties voor zaak ${i}`, 1300, y0 + i * 50))
	const listed = pairElements(rows(4, 300), rows(5, 320), 1200)
	assert.ok(listed.pairs.length >= 1)
})

test('a dialog is not placed by its top: the boards disagree on it and Nextcloud fixes it', () => {
	const dialog = (y) => ({ role: 'dialog', rect: { x: 520, y, w: 400, h: 300 } })
	const inner = (y) => ({ role: 'dialog-card', rect: { x: 544, y, w: 352, h: 80 } })
	const boardDialog = dialog(120), liveDialog = dialog(88)
	const origin = { x: 292, y: 90 }
	assert.deepEqual(positionReasons({ board: boardDialog, live: liveDialog }, origin, origin, { board: boardDialog, live: liveDialog }), [])
	// What sits inside the dialog is placed from the dialog's own top.
	assert.deepEqual(positionReasons({ board: inner(180), live: inner(148) }, origin, origin, { board: boardDialog, live: liveDialog }), [])
	assert.deepEqual(positionReasons({ board: inner(180), live: inner(158) }, origin, origin, { board: boardDialog, live: liveDialog }), ['y +10'])
	// Its x still counts.
	assert.deepEqual(positionReasons({ board: dialog(120), live: { ...dialog(88), rect: { x: 540, y: 88, w: 400, h: 300 } } }, origin, origin, null), ['x +20'])
})

test('a page component is placed from the content origin', () => {
	const c = (x, y) => ({ role: 'card', rect: { x, y, w: 800, h: 100 } })
	assert.deepEqual(positionReasons({ board: c(292, 300), live: c(292, 310) }, { x: 292, y: 90 }, { x: 292, y: 90 }, null), ['y +10'])
})

test('an untitled card that only frames a paired table is that table\'s frame, not an extra card', () => {
	const table = (y) => ({ role: 'table', rect: { x: 293, y, w: 1118, h: 440 } })
	const pager = (y) => ({ role: 'pager', rect: { x: 293, y, w: 1118, h: 61 } })
	const frame = { role: 'card', rect: { x: 292, y: 292.5, w: 1120, h: 504 } }
	const board = [table(309), pager(921)]
	const live = [table(293.5), pager(734.5), frame]
	const { pairs, extra } = pairComponents(board, live, 1400)
	assert.equal(pairs.length, 2)
	assert.deepEqual(extra, [])
	// A titled card, or one holding more than the table, still counts.
	const titled = { ...frame, title: 'Organisaties' }
	assert.equal(pairComponents(board, [table(293.5), pager(734.5), titled], 1400).extra.length, 1)
	const wide = { role: 'card', rect: { x: 292, y: 100, w: 1120, h: 900 } }
	assert.equal(pairComponents(board, [table(293.5), pager(734.5), wide], 1400).extra.length, 1)
})

test('a list card whose board side has no page links pairs as the table\'s frame, and live\'s pager under the table is not extra', () => {
	const table = (y, h) => ({ role: 'table', rect: { x: 293, y, w: 1118, h } })
	const board = [table(374, 445), { role: 'card', rect: { x: 292, y: 373, w: 1120, h: 489 } }]
	const live = [table(420.5, 1344.8), { role: 'pager', rect: { x: 293, y: 1765.3, w: 1118, h: 61 } }]
	const { pairs, missing, extra } = pairComponents(board, live, 1600)
	assert.equal(pairs.length, 1)
	assert.deepEqual(missing, [])
	assert.deepEqual(extra, [])
	// A pager far from any paired table still counts.
	assert.equal(pairComponents([table(374, 445)], [table(420.5, 300), { role: 'pager', rect: { x: 293, y: 1500, w: 1118, h: 61 } }], 1600).extra.length, 1)
})

test('the same title in another column does not pair; a toolbar pairs on its line whatever its width', () => {
	const side = { role: 'card', title: 'Alle zaken', rect: { x: 1080, y: 68, w: 360, h: 1072 } }
	const main = { role: 'card', title: 'Alle zaken', rect: { x: 264, y: 68, w: 816, h: 1072 } }
	const r = pairComponents([side], [main], 1200)
	assert.equal(r.pairs.length, 0)
	const tb = (w, y) => ({ role: 'toolbar', title: 'toolbar', rect: { x: 292, y, w, h: 40 } })
	const t = pairComponents([tb(1120, 188)], [tb(916.6, 184.5)], 1200)
	assert.equal(t.pairs.length, 1)
	// A narrower toolbar on another line does not pair.
	assert.equal(pairComponents([tb(1120, 188)], [tb(916.6, 600)], 1200).pairs.length, 0)
})

test('two icon-only buttons in the same place pair whatever each side names them; labelled ones still do not', () => {
	const fab = (label, text) => ({ kind: 'button', label, inControl: null, container: 0, rect: { x: 1340, y: 960, w: 56, h: 56 }, props: { h: 56, borderRadius: 28, background: 'rgb(54, 105, 165)', text, icon: true } })
	const r = pairElements([fab('AI-chat openen', false)], [fab('Open AI chat', false)], 1100)
	assert.equal(r.pairs.length, 1)
	assert.deepEqual([r.missing.length, r.extra.length], [0, 0])
	const t = pairElements([fab('Opslaan', true)], [fab('Bewaren', true)], 1100)
	assert.equal(t.pairs.length, 0)
})

test('a native radio or select is not compared on its border or inline padding against a drawn one', () => {
	const t = (native, border) => ({ kind: 'toggle', label: 'Verdagingsbrief', rect: { x: 0, y: 0, w: 20, h: 20 }, props: { h: 20, borderRadius: 10, border, background: null, native, color: 'rgb(0,0,0)', fontSize: 14, fontWeight: 400, paddingLeft: 0, paddingRight: 0, icon: false, text: false, badge: false } })
	assert.ok(!compareElement(t(true, 0), t(undefined, 2)).some((r) => r.flag))
	const f = (native, pr) => ({ kind: 'field', label: 'Filteren op zaaktype', rect: { x: 0, y: 0, w: 200, h: 40 }, props: { h: 40, borderRadius: 8, border: 1, borderColor: 'rgb(130,138,149)', background: null, native, color: 'rgb(0,0,0)', fontSize: 15, fontWeight: 400, paddingLeft: 10, paddingRight: pr, icon: true, text: true, badge: false } })
	assert.ok(!compareElement(f(true, 10), f(undefined, 30)).some((r) => r.flag))
	assert.ok(compareElement(f(undefined, 10), f(undefined, 30)).some((r) => r.flag))
})

test('an element below the captured frame pairs by label only, never by place, and is not extra unpaired', () => {
	const row = { kind: 'row', label: 'Inzage medisch verslag Fatma K', inControl: 'record card', container: 3, rect: { x: 1130, y: 1300, w: 260, h: 36 }, props: { h: 36, fontSize: 14 } }
	const tile = { kind: 'row', label: 'FK', inControl: 'record card', container: 3, rect: { x: 1130, y: 1500, w: 260, h: 56 }, props: { h: 56, fontSize: 12 }, belowFrame: true }
	const r = pairElements([row], [tile], 1417)
	assert.equal(r.pairs.length, 0)
	assert.equal(r.extra.length, 0)
})

test('a toolbar that wrapped is not compared on its control count: what wraps onto its lines follows the data', () => {
	const t = (controls, wrapped, h) => ({ role: 'toolbar', title: 'toolbar', rect: { x: 292, y: 234, w: 760, h }, ...(wrapped ? { wrapped } : {}), gap: 8, padding: { top: 0, right: 0, bottom: 0, left: 0 }, controls, controlHeight: 36, controlRadius: 8, controlFontSize: 14 })
	assert.ok(!compareProps(t(5, true, 86), t(6, true, 158)).some((r) => r.flag))
	assert.ok(compareProps(t(5, false, 40), t(6, false, 40)).some((r) => r.flag === 'chrome'))
})

test('a native checkbox is not compared on its icon or radius against a board\'s drawn square', () => {
	const t = (native, icon, borderRadius) => ({ kind: 'toggle', label: 'Een zaak wordt aan mij toegewezen', rect: { x: 0, y: 0, w: 18, h: 18 }, props: { h: 18, borderRadius, border: 0, background: null, native, color: 'rgb(0,0,0)', fontSize: 14, fontWeight: 400, paddingLeft: 0, paddingRight: 0, icon, text: false, badge: false } })
	assert.ok(!compareElement(t(undefined, true, 0), t(true, false, 8)).some((r) => r.flag))
	assert.ok(compareElement(t(undefined, true, 0), t(undefined, false, 0)).some((r) => r.flag))
})

test('a native date field is not compared on its icon against a board\'s text field', () => {
	const f = (native, icon) => ({ kind: 'field', label: 'Wanneer', rect: { x: 0, y: 0, w: 300, h: 40 }, props: { h: 40, borderRadius: 8, border: 1, borderColor: 'rgb(130,138,149)', background: null, native, color: 'rgb(0,0,0)', fontSize: 15, fontWeight: 400, paddingLeft: 12, paddingRight: 12, icon, text: true, badge: false } })
	assert.ok(!compareElement(f(undefined, false), f(true, true)).some((r) => r.flag))
})

test('a nav entry drawn as a button on the board and as a link row on live pairs by its label, without a kind flag', () => {
	const e = (kind) => ({ kind, label: 'Weergaven in mijn menu', inControl: null, container: 1, rect: { x: 284, y: 502, w: 182, h: 36 }, props: { h: 36, borderRadius: 8, border: 0, borderColor: null, background: 'rgb(234, 240, 247)', color: 'rgb(27, 28, 29)', fontSize: 15, fontWeight: 500, paddingLeft: 10, paddingRight: 10, icon: false, text: true, badge: false, gapNext: null } })
	const r = pairElements([e('button')], [e('row')], 1000)
	assert.deepEqual([r.pairs.length, r.pairs[0] && r.pairs[0].by], [1, 'label'])
	assert.ok(!compareElement(e('button'), e('row')).some((x) => x.flag))
})

test('a toolbar or listbox inside a dialog is placed from the dialog\'s top, as a dialog card is', () => {
	const dialog = (y) => ({ role: 'dialog', rect: { x: 400, y, w: 640, h: 707 } })
	const d = { board: dialog(120), live: dialog(88) }
	const origin = { x: 292, y: 90 }
	const tb = (y) => ({ role: 'toolbar', rect: { x: 424, y, w: 592, h: 75 } })
	assert.deepEqual(positionReasons({ board: tb(455), live: tb(422.5) }, origin, origin, d), [])
	// A listbox the select appended to the body runs on past the dialog's bottom: it starts inside it.
	const lb = (y) => ({ role: 'listbox', rect: { x: 424, y, w: 592, h: 900 } })
	assert.deepEqual(positionReasons({ board: lb(299), live: lb(264.5) }, origin, origin, d), [])
	// Control: a toolbar 10px lower in its dialog still fails.
	assert.deepEqual(positionReasons({ board: tb(455), live: tb(433) }, origin, origin, d), ['y +10'])
	// Control: outside the dialog on a side, the page origin still places it.
	assert.deepEqual(positionReasons({ board: tb(40), live: tb(8) }, origin, origin, d), ['y -32'])
})

test('a table at the same top-left corner pairs whatever its width, and its width difference is still reported', () => {
	const table = (w, h) => ({ role: 'table', title: 'table', rect: { x: 293, y: 309, w, h } })
	const r = pairComponents([table(1414.6, 655)], [table(1118, 1318)], 1200)
	assert.equal(r.pairs.length, 1)
	assert.ok(compareProps(r.pairs[0].board, r.pairs[0].live).some((x) => x.prop === 'rect.w' && Math.abs(x.delta) > 8))
	// Control: a table that starts elsewhere does not pair by its corner.
	const far = { role: 'table', title: 'table', rect: { x: 700, y: 309, w: 600, h: 600 } }
	assert.equal(pairComponents([table(1414.6, 655)], [far], 1200).pairs.length, 0)
})

test('a row\'s left padding is not flagged when its text starts at the same place; a moved text still flags', () => {
	const row = (paddingLeft, textInsetLeft) => ({ kind: 'row', label: 'Document beoordeeld', rect: { x: 315, y: 700, w: 753, h: 58 }, props: { h: 58, borderRadius: 0, border: 0, borderColor: null, background: 'rgb(255, 255, 255)', color: 'rgb(27, 28, 29)', fontSize: 15, fontWeight: 600, paddingLeft, paddingRight: 0, icon: true, text: true, badge: false, gapNext: null, textInsetLeft } })
	assert.ok(!compareElement(row(0, 48), row(48, 48)).some((r) => r.flag))
	assert.ok(compareElement(row(0, 48), row(48, 96)).some((r) => r.prop === 'paddingLeft' && r.flag))
	// Stored runs without the text start keep the padding rule.
	assert.ok(compareElement(row(0, undefined), row(48, undefined)).some((r) => r.prop === 'paddingLeft' && r.flag))
})

test('a line of another colour inside a field\'s frame on one side only is a border difference', () => {
	const f = (innerBorder, innerBorderColor) => ({ kind: 'field', label: 'Delen met', rect: { x: 424, y: 255, w: 592, h: 44 }, props: { h: 44, borderRadius: 8, border: 2, borderColor: 'rgb(27, 28, 29)', innerBorder, innerBorderColor, background: 'rgb(255, 255, 255)', color: 'rgb(27, 28, 29)', fontSize: 15, fontWeight: 400, paddingLeft: 8, paddingRight: 38, icon: true, text: false, badge: false, gapNext: null } })
	assert.ok(!compareElement(f(0, null), f(0, null)).some((r) => r.flag))
	assert.ok(compareElement(f(0, null), f(1, 'rgb(54, 105, 165)')).some((r) => r.prop === 'innerBorder' && r.flag))
})

test('a control named by an aria-label that starts with its visible text pairs with the board\'s control of that text', () => {
	const el = (label, x) => ({ kind: 'button', label, inControl: null, container: 1, interactive: true, rect: { x, y: 96, w: 140, h: 40 }, props: { h: 40, borderRadius: 20, background: 'rgb(231, 243, 234)', border: 0, fontSize: 14 } })
	const r = pairElements([el('Beschikbaar', 1000)], [el('Beschikbaar: routering stelt je in de wachtrij', 1004)], 900)
	assert.deepEqual([r.pairs.length, r.missing.length, r.extra.length], [1, 0, 0])
	// Control: a different control whose name only shares a first word ("Beschikbaarheid plannen") stays two controls.
	const c = pairElements([el('Beschikbaar', 1000)], [el('Beschikbaarheid plannen', 1004)], 900)
	assert.deepEqual([c.pairs.length, c.missing.length, c.extra.length], [0, 1, 1])
})

test('a control of the same size whose name goes on after its visible text pairs with the board\'s control of that text', () => {
	const el = (label, x, w) => ({ kind: 'button', label, inControl: null, container: 1, interactive: true, rect: { x, y: 540, w, h: 30 }, props: { h: 30, borderRadius: 8, background: 'rgb(54, 105, 165)', border: 0, fontSize: 13 } })
	const r = pairElements([el('Deelnemen', 846, 87)], [el('Deelnemen aan Overleg Havenpark', 846, 87)], 900)
	assert.deepEqual([r.pairs.length, r.missing.length, r.extra.length], [1, 0, 0])
	// Control: a wider control whose name only starts with the same word ("Deelnemen aan alle overleggen", a toolbar
	// button) is another control.
	const c = pairElements([el('Deelnemen', 846, 87)], [el('Deelnemen aan alle overleggen', 300, 220)], 900)
	assert.deepEqual([c.pairs.length, c.missing.length, c.extra.length], [0, 1, 1])
})

test('a per-row action named by its row on one side pairs with the same row\'s action, not the first in reading order', () => {
	// Board: "Acties voor <file>" per row; Nextcloud names every row's menu just "Acties" (officeeu FilesList).
	const el = (label, y) => ({ kind: 'button', label, inControl: null, container: 6, interactive: true, inRow: true, rect: { x: 1110, y, w: 40, h: 40 }, props: { h: 40, borderRadius: 8, background: 'rgb(255, 255, 255)', border: 0, fontSize: 13 } })
	const files = ['Tekeningen', '01 Offerte', '02 Contract', '03 Migratie']
	const B = files.map((f, i) => el(`Acties voor ${f}`, 193 + i * 55))
	// The live rows sit 54px apart and start one row lower than the board's first (a row the board does not draw).
	const L = [139, ...files.map((_, i) => 193 + i * 54)].map((y) => el('Acties', y))
	const r = pairElements(B, L, 900)
	assert.equal(r.pairs.length, 4)
	for (const p of r.pairs) assert.ok(Math.abs(p.board.rect.y - p.live.rect.y) <= 4, `${p.board.label} at ${p.board.rect.y} paired with live at ${p.live.rect.y}`)
	// A board button above the rows that no live button stands beside ("Acties voor de selectie", the live selection
	// menu has another name) and is taken first does not take the first row's action.
	const s = pairElements([el('Acties voor de selectie', 143), ...B], L.slice(1), 900)
	assert.equal(s.pairs.filter((p) => p.board.label !== 'Acties voor de selectie').length, 4)
	for (const p of s.pairs.filter((p) => p.board.label !== 'Acties voor de selectie')) assert.ok(Math.abs(p.board.rect.y - p.live.rect.y) <= 4, `${p.board.label} at ${p.board.rect.y} paired with live at ${p.live.rect.y}`)
	// The selection head's menu does not take a row's action further down either (officeeu FilesGrid, whose board
	// draws no per-tile actions): it is missing on live, not paired with a tile's "Acties" 250px lower.
	const g = pairElements([el('Acties voor de selectie', 143)], [391, 391, 391, 640, 640].map((y) => el('Acties', y)), 900)
	assert.equal(g.pairs.length, 0)
})

test('a tag in a list row does not stand for a chip outside the rows (an active-filter chip in the toolbar)', () => {
	const tag = (label, x, y, h, inRow, background) => ({ kind: 'pill', label, inControl: null, interactive: false, inRow, container: inRow ? 6 : 5, rect: { x, y, w: 60, h }, props: { h, borderRadius: h / 2, border: 0, background, color: 'rgb(0, 0, 0)', fontSize: 13, fontWeight: 600, paddingLeft: 10, paddingRight: 10, icon: false, text: true, badge: false, gapNext: null } })
	const chips = [tag('Soort: Verzoek', 713, 253, 30, false, 'rgb(234, 240, 247)'), tag('Status: Nieuw', 860, 253, 30, false, 'rgb(234, 240, 247)')]
	const rowTags = (y0) => ['Klacht', 'Verzoek', 'Vraag'].map((t, i) => tag(t, 709, y0 + i * 52, 21, true, 'rgb(252, 237, 236)'))
	const r = pairElements(chips, rowTags(374), 1400)
	assert.deepEqual(r.pairs.filter((p) => p.board.label === 'Soort: Verzoek'), [])
	// Control: tags in the rows on both sides pair as one group, whatever their values.
	const rows = pairElements(rowTags(380).map((t) => ({ ...t, label: `${t.label} x` })), rowTags(374), 1400)
	assert.equal(rows.pairs.filter((p) => p.by.startsWith('group')).length, 1)
})

test('a table inside a paired card whose counterpart draws its rows without a table is that card\'s content', () => {
	const box = (t, x, y, w, h) => ({ role: 'card', title: t, rect: { x, y, w, h }, props: {} })
	const table = (x, y, w, h) => ({ role: 'table', title: 'table', rect: { x, y, w, h } })
	const board = [box('Werkvoorraad per zaaktype', 1112, 746, 300, 196)]
	const live = [box('Werkvoorraad per zaaktype', 1112, 743, 300, 188), table(1135, 792, 254, 72)]
	const { pairs, extra } = pairComponents(board, live, 1400)
	assert.equal(pairs.length, 1)
	assert.deepEqual(extra, [])
	// Control: the same table outside the card is still extra on live.
	const { extra: outside } = pairComponents(board, [live[0], table(300, 400, 254, 72)], 1400)
	assert.equal(outside.length, 1)
})

test('a list row pairs only with a row of the same card, never by group across cards', () => {
	const row = (label, card, y) => ({ kind: 'row', label, inControl: 'record card', interactive: false, container: 1, inCard: card, rect: { x: 315, y, w: 754, h: 56 }, props: { h: 56, fontSize: 15, fontWeight: 600, background: 'rgb(255, 255, 255)' } })
	const board = [row('Toelichting stukken aan de verzoeker 14 okt, 10:00', 'Afspraken', 1520), row('Hoorzitting 21 okt, 14:00', 'Afspraken', 1576)]
	const live = (card) => [row('Besluit opstellen Eigenaar Pieter Jansen', card, 1175), row('Besluit verzenden Eigenaar Pieter Jansen', card, 1236)]
	assert.equal(pairElements(board, live('Wat hierna komt'), 2000).pairs.length, 0)
	// Control: the same rows in cards of the same title pair by group, as before.
	assert.equal(pairElements(board, live('Afspraken'), 2000).pairs.length, 1)
})

test('a link drawn as a card on one side and as a button or row on the other pairs when label and box agree', () => {
	const rect = (x, y, w, h) => ({ x, y, w, h })
	const el = (kind, label, r) => ({ kind, label, inControl: null, count: 1, rect: r })
	const r = pairAcrossKinds({
		missingOnLive: [
			{ role: 'card', title: 'Contact en openingstijden', rect: rect(80, 2826.4, 231.4, 50) },
			{ role: 'card', title: 'Terug naar mijn zaken', rect: rect(1164.3, 223, 195.7, 48) },
			// Same label, another place: a real difference, still missing.
			{ role: 'card', title: 'Document toevoegen', rect: rect(16, 919, 358, 56) },
		],
		extraOnLive: [{ role: 'card', title: 'Nieuw verzoek', rect: rect(292, 191, 176.7, 97) }],
		missingElements: [el('row', 'Nieuw verzoek', rect(292, 194, 173.7, 104.5)), el('field', 'Zoeken', rect(0, 0, 200, 40))],
		extraElements: [
			el('button', 'Contact en openingstijden', rect(80, 2829.5, 243.4, 47.5)),
			el('button', 'Terug naar Mijn zaken', rect(1151.5, 223, 208.5, 44)),
			el('badge', 'Document toevoegen', rect(169.8, 1535.5, 204.2, 44)),
			// Another label in the same box does not pair.
			el('button', 'Bezwaar maken', rect(80, 2829.5, 243.4, 47.5)),
		],
	})
	assert.deepEqual(r.missingOnLive.map((c) => c.title), ['Document toevoegen'])
	assert.deepEqual(r.extraOnLive, [])
	assert.deepEqual(r.extraElements.map((e) => e.label), ['Document toevoegen', 'Bezwaar maken'])
	assert.deepEqual(r.missingElements.map((e) => e.label), ['Zoeken'])
	assert.deepEqual(r.crossKind.map((p) => `${p.board.kind}/${p.live.kind} ${p.board.label}`), ['card/button Contact en openingstijden', 'card/button Terug naar mijn zaken', 'row/card Nieuw verzoek'])
	// Running it again on a report it already paired changes nothing.
	assert.equal(pairAcrossKinds(r).crossKind.length, 3)
})

test('a field never pairs with a card of its label', () => {
	const r = pairAcrossKinds({
		missingOnLive: [{ role: 'card', title: 'Reden', rect: { x: 0, y: 0, w: 400, h: 40 } }],
		extraOnLive: [],
		missingElements: [],
		extraElements: [{ kind: 'field', label: 'Reden', rect: { x: 0, y: 0, w: 400, h: 40 } }],
	})
	assert.equal(r.missingOnLive.length, 1)
	assert.equal(r.crossKind, undefined)
})

test('a titled card pairs with an untitled card whose lead line is that title, in the same column', () => {
	const kpi = (rect, extra) => ({ role: 'card', rect, depth: 0, ...extra })
	const board = [kpi({ x: 1052, y: 1217, w: 360, h: 168 }, { title: 'Dekking pijplijn', header: { fontSize: 17 } })]
	const live = [
		kpi({ x: 292, y: 1406, w: 357.3, h: 216 }, { lead: 'Dekking pijplijn', record: { deck: 2, index: 0, count: 3 } }),
		kpi({ x: 1054.7, y: 1406, w: 357.3, h: 216 }, { lead: 'Dekking pijplijn', record: { deck: 2, index: 2, count: 3 } }),
	]
	const { pairs, missing } = pairComponents(board, live, 1640)
	assert.deepEqual(missing, [])
	assert.equal(pairs.length, 1)
	assert.equal(pairs[0].by, 'lead')
	assert.equal(pairs[0].live.rect.x, 1054.7)
	// The heading the board draws and live does not is still reported.
	assert.equal(compareProps(pairs[0].board, pairs[0].live).find((r) => r.prop === 'header (title row)').flag, 'chrome')
	// Another lead does not pair by its words (the deck card far below the board's is left to position pairing).
	const other = pairComponents(board, [kpi({ x: 1054.7, y: 1406, w: 357.3, h: 216 }, { lead: 'Omzet per bron', record: { deck: 2, index: 2, count: 3 } })], 1640)
	assert.deepEqual(other.pairs, [])
})

test('a filter chip pairs by its field label, whatever value it holds', () => {
	const chip = (label, x, w, h) => ({ ...pill(label, x, 253, h, { interactive: h > 22 }), rect: { x, y: 253, w, h } })
	const r = pairElements(
		[chip('Deadline: 1 tot en met 31 oktober', 713.5, 256.1, 30), chip('Filter verwijderen: Deadline: 1 tot en met 31 okto', 941.6, 22, 22)],
		[chip('Deadline: 21 oktober tot en met 10 november', 713.5, 330, 30), chip('Filter verwijderen: Deadline: 21 oktober tot en me', 1011.5, 22, 22)],
		1200,
	)
	assert.deepEqual(r.pairs.map((p) => [p.board.rect.w, p.live.rect.w, p.by]), [[256.1, 330, 'field'], [22, 22, 'field']])
	assert.equal(r.missing.length + r.extra.length, 0)
	// The pair is one chip: its colours are compared as a chip's, not left out as a status tag's.
	const rows = compareElement(r.pairs[0].board, { ...r.pairs[0].live, props: { ...r.pairs[0].live.props, background: 'rgb(255, 255, 255)' } }, r.pairs[0].by)
	assert.ok(rows.some((x) => x.prop === 'background' && x.flag), JSON.stringify(rows))
	// Control: two chips on different fields stay two chips.
	const other = pairElements([chip('Deadline: 1 tot en met 31 oktober', 713.5, 256.1, 30)], [chip('Status: Open', 713.5, 120, 30)], 1200)
	assert.ok(!other.pairs.some((p) => p.by === 'field'))
	// Control: a status tag "Te laat: 2 dagen" is no filter chip of a field a pill "Te laat" names.
	const bare = pairElements([chip('Te laat', 713.5, 80, 30)], [chip('Te laat: 2 dagen', 713.5, 120, 30)], 1200)
	assert.ok(!bare.pairs.some((p) => p.by === 'field'))
})

test('a pill pairs by label inside its paired card first, never with the same label in another card', () => {
	const pill = (label, x, y, bg) => ({ kind: 'pill', label, interactive: false, rect: { x, y, w: 59.7, h: 21 }, props: { h: 21, borderRadius: 11, background: bg, border: 0, fontSize: 12 } })
	const red = 'rgb(250, 220, 220)', amber = 'rgb(250, 240, 200)'
	const woo = (y, h) => ({ board: { role: 'card', title: 'Wettelijke Woo-termijnen', rect: { x: 292, y, w: 1120, h } }, live: { role: 'card', title: 'Wettelijke Woo-termijnen', rect: { x: 292, y: y + 3, w: 1120, h } } })
	const perf = { board: { role: 'card', title: 'Prestaties per zaaktype', rect: { x: 292, y: 2000, w: 1120, h: 260 } }, live: { role: 'card', title: 'Prestaties per zaaktype', rect: { x: 292, y: 2003, w: 1120, h: 260 } } }
	// The board's Woo table draws three Kritiek rows and one Risico; live draws two Kritiek and two Risico.
	const board = [pill('Kritiek', 1259, 1721, red), pill('Kritiek', 1259, 1765, red), pill('Kritiek', 1259, 1809, red), pill('Risico', 1259, 1853, amber), pill('Kritiek', 1356, 2063, red)]
	const live = [pill('Kritiek', 1317, 1724, red), pill('Kritiek', 1317, 1768, red), pill('Risico', 1317, 1812, amber), pill('Risico', 1317, 1856, amber), pill('Kritiek', 1356, 2066, red)]
	const r = pairElements(board, live, 2400, [woo(1650, 300), perf])
	const across = r.pairs.filter((p) => (p.board.rect.y < 2000) !== (p.live.rect.y < 2000))
	assert.deepEqual(across, [])
	const perfPair = r.pairs.find((p) => p.board.rect.y === 2063)
	assert.equal(perfPair.live.rect.y, 2066)
	assert.equal(r.missing.length, 1)
	assert.equal(r.missing[0].label, 'Kritiek')
	assert.equal(r.extra.length, 1)
	assert.equal(r.extra[0].label, 'Risico')
	// Control: without the card pairs the label still pairs page-wide with the nearest, as before.
	const page = pairElements(board, live, 2400)
	assert.equal(page.pairs.find((p) => p.board.rect.y === 1809).live.rect.y, 2066)
})

test('an avatar of a list row that live does not draw does not take the same initials from another paired card', () => {
	const tile = (y, size) => ({ kind: 'pill', label: 'SV', interactive: false, rect: { x: 1120, y, w: size, h: size }, props: { h: size, borderRadius: size / 2, background: 'rgb(240, 241, 243)', border: 0, fontSize: size === 32 ? 12 : 16 } })
	const pair = (title, y, h) => ({ board: { role: 'card', title, rect: { x: 292, y, w: 700, h } }, live: { role: 'card', title, rect: { x: 292, y, w: 700, h } } })
	const mail = pair('E-mail', 600, 400), side = { board: { role: 'card', title: 'Aanvrager', rect: { x: 1100, y: 900, w: 312, h: 140 } }, live: { role: 'card', title: 'Aanvrager', rect: { x: 1100, y: 900, w: 312, h: 140 } } }
	const r = pairElements([{ ...tile(700, 32), x: 0, rect: { x: 315, y: 700, w: 32, h: 32 } }, tile(950, 40)], [tile(950, 40)], 1400, [mail, side])
	assert.equal(r.pairs.length, 1)
	assert.equal(r.pairs[0].board.props.h, 40)
})

test('the number a badge shows is compared: 5 on live against 3 on the board is a state flag', () => {
	const bell = (text) => ({ role: 'chrome', title: 'header: icon button Meldingen', rect: { x: 0, y: 0, w: 36, h: 36 }, props: { badge: 'count', count: { text, h: 18, minWidth: 18 } } })
	assert.equal(compareProps(bell('3'), bell('5')).find((r) => r.prop === 'props.count.text').flag, 'state')
	assert.equal(compareProps(bell('3'), bell('3')).find((r) => r.prop === 'props.count.text').flag, null)
})

test('figure tiles pair by position and report their numbers as data', () => {
	// A KPI tile titled by its number: "1" on the board, "0" live is the same tile, one level shallower live because
	// the board draws the greeting band around it as a card.
	const ph = { role: 'pageHeader', title: 'Goedemorgen, Sanne', rect: { x: 112, y: 111, w: 732, h: 98 }, depth: 0 }
	const band = { role: 'card', title: 'Goedemorgen, Sanne', rect: { x: 0, y: 75, w: 1440, h: 263.6 }, depth: 0, band: true }
	const fig = (title, y, depth) => ({ role: 'card', title, rect: { x: 286, y, w: 162, h: 76 }, depth, header: { fontSize: 28 } })
	const board = [ph, band, fig('1', 229, 1)]
	const live = [{ ...ph }, fig('0', 246.5, 0)]
	const { pairs, missing, extra } = pairComponents(board, live, 1560)
	const p = pairs.find((x) => x.board.title === '1')
	assert.equal(p?.live.title, '0')
	assert.equal(p.by, 'figure')
	assert.equal(p.name, 'card@286,229')
	assert.deepEqual(missing, [])
	assert.deepEqual(extra, [])
	const value = compareProps(p.board, p.live).find((r) => r.prop === 'value')
	assert.deepEqual([value.board, value.live, value.flag], ['1', '0', null])
})

test('a figure tile with two numbers pairs with its counterpart', () => {
	const fig = (title, x, y) => ({ role: 'card', title, rect: { x, y, w: 170.3, h: 92 }, depth: 0 })
	const { pairs, missing, extra } = pairComponents([fig('3,4', 282, 229)], [fig('3,0', 280, 238)], 1895)
	assert.equal(pairs.length, 1)
	assert.deepEqual(missing, [])
	assert.deepEqual(extra, [])
})

test('the greeting band drawn as a card on one side is the page header, and its height is compared there', () => {
	const ph = (band) => ({ role: 'pageHeader', title: 'Goedemorgen, Ruud', rect: { x: 112, y: 111, w: 700, h: 98 }, header: { fontSize: 40 }, band })
	const board = [ph({ h: 263.6, background: 'rgb(230, 242, 245)' }), { role: 'card', title: 'Goedemorgen, Ruud', rect: { x: 0, y: 75, w: 1440, h: 263.6 }, depth: 0 }]
	const live = [ph({ h: 283.6, background: 'rgb(230, 242, 245)' })]
	const { pairs, missing, extra } = pairComponents(board, live, 1895)
	assert.deepEqual(missing, [])
	assert.deepEqual(extra, [])
	const rows = compareProps(pairs[0].board, pairs[0].live)
	const h = rows.find((r) => r.prop === 'band.h')
	assert.equal(h.delta, 20)
	assert.equal(h.flag, 'spacing')
	assert.equal(rows.find((r) => r.prop === 'band.background').flag, null)
})

test('a page-wide card around the page header with another title is still a card', () => {
	const ph = { role: 'pageHeader', title: 'Zaken', rect: { x: 112, y: 111, w: 700, h: 60 } }
	const other = { role: 'card', title: 'Meldingen', rect: { x: 0, y: 75, w: 1440, h: 200 }, depth: 0 }
	const { missing } = pairComponents([ph, other], [{ ...ph }], 1400)
	assert.deepEqual(missing.map((c) => c.title), ['Meldingen'])
})

test('an avatar pairs by initials with the name the other side gives it', () => {
	assert.equal(initialsOf('SV', 'Sanne Verhoeven'), true)
	assert.equal(initialsOf('BvdB', 'Bas van den Berg'), true)
	assert.equal(initialsOf('BB', 'Bas van den Berg'), true)
	assert.equal(initialsOf('NE', 'Noor El Idrissi'), true)
	assert.equal(initialsOf('NEI', 'Noor El Idrissi'), true)
	assert.equal(initialsOf('NI', 'Noor El Idrissi'), true)
	assert.equal(initialsOf('EI', 'Noor El Idrissi'), false)
	assert.equal(initialsOf('SV', 'Ruud Hofstede'), false)
	assert.equal(initialsOf('Sanne', 'Sanne Verhoeven'), false)
	const av = (kind, label, x, size, background) => ({ kind, label, inControl: null, container: 'team', rect: { x, y: 1440, w: size, h: size }, props: { h: size, borderRadius: 17, border: 2, borderColor: 'rgb(255, 255, 255)', background, color: 'rgb(255, 255, 255)', fontSize: 12, fontWeight: 700, paddingLeft: 0, paddingRight: 0, icon: false, text: true, badge: false, gapNext: null } })
	const board = [av('badge', 'SV', 493, 38, 'rgb(0, 82, 110)'), av('badge', 'RH', 749, 38, 'rgb(255, 147, 0)')]
	const live = [av('pill', 'Ruud Hofstede', 767, 34, 'rgb(255, 147, 0)'), av('pill', 'Sanne Verhoeven', 795, 34, 'rgb(0, 82, 110)')]
	const r = pairElements(board, live, 1560)
	assert.deepEqual(r.pairs.map((p) => `${p.board.label}=${p.live.label} ${p.by}`), ['SV=Sanne Verhoeven initials', 'RH=Ruud Hofstede initials'])
	assert.deepEqual(r.missing, [])
	assert.deepEqual(r.extra, [])
	// Badge against pill is not a shape difference for an avatar; the 4px smaller disc is a size difference.
	const rows = compareElement(r.pairs[0].board, r.pairs[0].live, 'initials')
	assert.equal(rows.find((x) => x.prop === 'kind').flag, null)
	assert.equal(rows.find((x) => x.prop === 'h').flag, 'spacing')
	assert.equal(rows.find((x) => x.prop === 'background').flag, null)
	// Another person's colour on the same initials is a colour difference: the pair is one person.
	assert.equal(compareElement(r.pairs[0].board, { ...r.pairs[0].live, props: { ...r.pairs[0].live.props, background: 'rgb(255, 147, 0)' } }, 'initials').find((x) => x.prop === 'background').flag, 'color')
})

test('a component squeezed to a sliver under a chrome-only frame is neither missing nor extra', () => {
	// A header board is 69px tall; live, the page area gets the 1px under the 68px bar, so the page header measures
	// 1440x1 at y 68. Nothing of it can be seen or compared.
	const bar = { role: 'card', title: 'Bar', rect: { x: 0, y: 0, w: 1440, h: 68 }, depth: 0 }
	const sliver = { role: 'pageHeader', title: 'Alle zaken', rect: { x: 0, y: 68, w: 1440, h: 1 }, depth: 0 }
	const { extra, missing } = pairComponents([bar], [bar, sliver], 69)
	assert.deepEqual(extra, [])
	const r = pairComponents([bar, sliver], [bar], 69)
	assert.deepEqual(r.missing, [])
	// A 4px band is still a component.
	const band = { ...sliver, rect: { ...sliver.rect, h: 4 } }
	assert.equal(pairComponents([bar], [bar, band], 72).extra.length, 1)
})
