// Steps that bring the live page into the board's state before it is measured: open a menu, pick an option, fill a
// field. They play in the order given, so a step can depend on the one before it (type into a search, then click the
// option it found). The same list is what REVIEW/boards.json keeps per board.
//
// A step is one of:
//   { "click": "<selector>" }
//   { "clickIf": "<selector>" }                      clicks it when it shows within 8 seconds, else goes on: a
//                                                    first-run card that a fresh instance shows and a used one does
//                                                    not (the app menu's walkthrough, closed by its close button)
//   { "fill": "<selector>", "value": "<text>" }      replaces the field's value at once
//                                                    (a value "env:<NAME>" is read from that environment variable
//                                                    when the step plays, so a spec row names an account's
//                                                    COMPDIFF_<ROLE>_USER / _PASSWORD and never holds them; the
//                                                    same for "type")
//   { "type": "<selector>", "value": "<text>" }      types key by key, for a field that searches as you type
//   { "press": "<selector>", "key": "<key>" }        one key, such as Enter or ArrowDown
//   { "wait": <milliseconds> }
//   { "waitFor": "<selector>" }
//   { "dragFiles": "<selector>", "files": ["<name>", ...] }   drags files over a drop zone and holds them there,
//                                                            without dropping (a board that draws the drop state)
//   { "goto": "<path>" }                             opens another page of the same instance and waits for it, for
//                                                    a board that draws what visiting pages leaves behind (DqMyWork
//                                                    "Verder werken" lists the cases opened last); end on the route
//                                                    the board is measured at
//   { "offline": true }                              takes the page off the network (navigator.onLine false, the
//                                                    'offline' event fires), for a board that draws the offline state;
//                                                    { "offline": false } brings it back
// Nothing here writes: compdiff refuses every write request to the live instance, and a step that would submit a
// form only meets that refusal.
import fs from 'node:fs'

const KINDS = ['click', 'clickIf', 'fill', 'type', 'press', 'wait', 'waitFor', 'dragFiles', 'offline', 'goto']

/**
 * Check one step and return it in its plain form.
 *
 * @param {object} step The step.
 * @param {number} index Its place in the list, for the error.
 * @return {{kind: string, selector?: string, value?: string, key?: string, ms?: number, offline?: boolean, path?: string}} The step.
 */
export function normaliseStep(step, index = 0) {
	if (!step || typeof step !== 'object' || Array.isArray(step)) {
		throw new Error(`step ${index + 1}: not an object`)
	}
	const kinds = KINDS.filter((k) => k in step)
	if (kinds.length !== 1) {
		throw new Error(`step ${index + 1}: needs exactly one of ${KINDS.join(', ')}`)
	}
	const kind = kinds[0]
	if (kind === 'wait') {
		const ms = Number(step.wait)
		if (!Number.isFinite(ms) || ms < 0) throw new Error(`step ${index + 1}: wait needs a number of milliseconds`)
		return { kind, ms }
	}
	if (kind === 'offline') {
		if (typeof step.offline !== 'boolean') throw new Error(`step ${index + 1}: offline needs true or false`)
		return { kind, offline: step.offline }
	}
	if (kind === 'goto') {
		if (typeof step.goto !== 'string' || !step.goto.startsWith('/')) throw new Error(`step ${index + 1}: goto needs a path on the instance, starting with /`)
		return { kind, path: step.goto }
	}
	const selector = step[kind]
	if (typeof selector !== 'string' || selector.trim() === '') {
		throw new Error(`step ${index + 1}: ${kind} needs a selector`)
	}
	if (kind === 'fill' || kind === 'type') {
		if (typeof step.value !== 'string') throw new Error(`step ${index + 1}: ${kind} needs a value`)
		return { kind, selector, value: step.value }
	}
	if (kind === 'dragFiles') {
		const files = Array.isArray(step.files) ? step.files.filter((f) => typeof f === 'string' && f !== '') : []
		if (files.length === 0) throw new Error(`step ${index + 1}: dragFiles needs files, a list of file names`)
		return { kind, selector, files }
	}
	if (kind === 'press') {
		if (typeof step.key !== 'string' || step.key === '') throw new Error(`step ${index + 1}: press needs a key`)
		return { kind, selector, key: step.key }
	}
	return { kind, selector }
}

/**
 * Read a --width argument: the viewport both pages are measured at, so a phone board (MobileCase, 390px) is compared
 * with the live page at a phone's width. Unset, 1440, the width every desktop board is drawn at.
 *
 * @param {string|undefined} arg The argument.
 * @return {number} The width in pixels.
 */
export function parseWidth(arg) {
	if (arg === undefined) return 1440
	const width = Number(arg)
	if (!Number.isInteger(width) || width < 320 || width > 2560) throw new Error('--width must be a whole number from 320 to 2560')
	return width
}

const WEEKDAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

/**
 * Read a --clock argument: the moment the live page believes it is, for a board drawn on a fixed date (a calendar
 * opened on December 2026, a "today" row). Unset, the real time. `@<weekday> HH:MM` is that day of the measuring
 * week (Monday first) and `@today HH:MM` today, at that local time: for a board drawn on a weekday whose data moves
 * with the day it is measured (a week strip with today marked).
 *
 * @param {string|undefined} arg An ISO date or date-time, or `@<weekday>|@today HH:MM`.
 * @param {Date} now The measuring moment a relative clock counts from.
 * @return {Date|null} The moment, or null for the real time.
 */
export function parseClock(arg, now = new Date()) {
	if (arg === undefined) return null
	const rel = /^@([a-z]+) (\d{2}):(\d{2})$/.exec(arg)
	if (rel) {
		const day = rel[1] === 'today' ? (now.getDay() + 6) % 7 : WEEKDAYS.indexOf(rel[1])
		const h = Number(rel[2]), m = Number(rel[3])
		if (day < 0 || h > 23 || m > 59) throw new Error('--clock must be an ISO date such as 2026-12-01T09:00:00, or @monday 13:00')
		return new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7) + day, h, m)
	}
	const at = new Date(arg)
	if (!/^\d{4}-\d{2}-\d{2}/.test(arg) || Number.isNaN(at.getTime())) throw new Error('--clock must be an ISO date such as 2026-12-01T09:00:00, or @monday 13:00')
	return at
}

/**
 * The text a fill or type step enters: its value, or for "env:<NAME>" that environment variable, so a credential
 * stays out of the spec file. An unset variable is an error: the step would otherwise enter the name itself.
 *
 * @param {string} value The step's value.
 * @param {object} [env] The environment.
 * @return {string} The text to enter.
 */
export function stepValue(value, env = process.env) {
	const match = /^env:([A-Za-z_][A-Za-z0-9_]*)$/.exec(value)
	if (!match) return value
	const text = env[match[1]]
	if (typeof text !== 'string' || text === '') throw new Error(`step value ${value}: ${match[1]} is not set`)
	return text
}

/**
 * Read a --steps argument: a JSON array, or `@<file>` holding one.
 *
 * @param {string} arg The argument.
 * @return {Array<object>} The checked steps.
 */
export function parseSteps(arg) {
	const text = arg.startsWith('@') ? fs.readFileSync(arg.slice(1), 'utf8') : arg
	const list = JSON.parse(text)
	if (!Array.isArray(list)) throw new Error('--steps must be a JSON array')
	return list.map(normaliseStep)
}

/**
 * Play the steps on a Playwright page, in order. A click or a wait that fails stops the run, because the page is
 * then not in the state the board draws; a fill that fails is reported and skipped, as --fills always did.
 *
 * @param {object} page A Playwright page.
 * @param {Array<object>} steps Checked steps.
 * @param {(message: string) => void} [warn] Where a skipped fill is reported.
 * @return {Promise<void>}
 */
export async function playSteps(page, steps, warn = (m) => console.error(m)) {
	// Which step last put the focus somewhere: a filled field is drawn at rest on a board, so after the steps it is left
	// (blurred) and its border is not the focus ring; a typed one (a search as you type) or a click keeps the focus.
	let focusBy = null
	for (const step of steps) {
		if (['fill', 'type', 'click', 'press'].includes(step.kind)) focusBy = step.kind
		if (step.kind === 'clickIf') {
			const shown = await page.waitForSelector(step.selector, { state: 'visible', timeout: 8000 }).then(() => true, () => false)
			if (shown) {
				await page.click(step.selector, { timeout: 15000 })
				await page.waitForTimeout(1000)
			} else warn(`clickIf: ${step.selector} not shown, nothing to click`)
		}
		if (step.kind === 'click') {
			await page.click(step.selector, { timeout: 60000 })
			await page.waitForTimeout(1500)
		} else if (step.kind === 'fill') {
			// An unset env: value stops the run; only a field that is not there is skipped.
			const value = stepValue(step.value)
			try {
				await page.fill(step.selector, value, { timeout: 15000 })
			} catch (e) {
				warn(`fill skipped: ${step.selector} ${String(e.message).split('\n')[0]}`)
			}
			await page.waitForTimeout(500)
		} else if (step.kind === 'type') {
			await page.locator(step.selector).pressSequentially(stepValue(step.value), { delay: 40, timeout: 30000 })
			await page.waitForTimeout(1500)
		} else if (step.kind === 'press') {
			await page.press(step.selector, step.key, { timeout: 15000 })
			await page.waitForTimeout(500)
		} else if (step.kind === 'wait') {
			await page.waitForTimeout(step.ms)
		} else if (step.kind === 'waitFor') {
			await page.waitForSelector(step.selector, { timeout: 60000 })
		} else if (step.kind === 'dragFiles') {
			// dragenter and dragover with a DataTransfer of empty files; never drop, so nothing is uploaded.
			await page.$eval(step.selector, (el, names) => {
				const data = new DataTransfer()
				for (const name of names) data.items.add(new File([''], name))
				const r = el.getBoundingClientRect()
				const at = { bubbles: true, cancelable: true, dataTransfer: data, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }
				el.dispatchEvent(new DragEvent('dragenter', at))
				el.dispatchEvent(new DragEvent('dragover', at))
			}, step.files)
			await page.waitForTimeout(1000)
		} else if (step.kind === 'goto') {
			await page.goto(new URL(step.path, page.url()).href, { waitUntil: 'load', timeout: 90000 })
			await page.waitForTimeout(3000)
		} else if (step.kind === 'offline') {
			await page.context().setOffline(step.offline)
			await page.waitForTimeout(1500)
		}
	}
	// The pointer stays where the last click left it: a row's menu toggle under it is measured in its hover colour.
	if (steps.some((s) => s.kind === 'click' || s.kind === 'clickIf')) await page.mouse.move(0, 0)
	if (focusBy === 'fill') await page.evaluate(() => { if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur() })
}
