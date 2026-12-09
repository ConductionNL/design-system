#!/usr/bin/env node
// node gate.mjs <rundir> [--baseline <baseline.json>] [--write <baseline.json>] [--summary <file.md>]
// The flag counts per board of a runall.sh run, by severity, and a gate against a committed baseline. A demo stack's
// CI measures its boards with runall.sh and runs this to see whether a change raised any board's counts.
//
//   high    component level: a component flagged, missing on live or extra on live (a card, a header, a table, a
//           dialog). What a reader sees as a different screen.
//   medium  element level: a button, field, chip or row flagged, or missing or extra on live (not counting the groups
//           whose length follows the data).
//
// It applies the current comparison rules to the stored measurements, as summarize.mjs does. Writes <rundir>/
// counts.json and counts.md (a table for a CI step summary; --summary appends it to that file too). With --baseline
// it exits 1 when a board's high or medium count is above its baseline, or a board the baseline measured was not
// measured this time; a lower count is reported as an improvement to commit. --write writes the counts as a new
// baseline. Run the tests with `node --test scripts/screens/compdiff/gate.test.mjs`.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { compareProps, normalizeLegacy, addPage, elementRows, isRepeated, markListElements, pairAcrossKinds } from './compare.mjs'

/**
 * The severity counts of one board's report.
 *
 * @param {object} raw A <Board>.json as compdiff.mjs writes it.
 * @return {{high: number, medium: number}} The counts.
 */
export function boardCounts(raw) {
	const r = pairAcrossKinds(markListElements(addPage(normalizeLegacy(raw))))
	const comps = r.components || []
	const flaggedComps = comps.filter((c) => compareProps(c.board, c.live).some((x) => x.flag)).length
	const flaggedEls = (r.elements || []).filter((e) => elementRows(e).some((x) => x.flag)).length
	const unpairedEls = [...(r.missingElements || []), ...(r.extraElements || [])].filter((e) => !isRepeated(e)).length
	return { high: flaggedComps + (r.missingOnLive || []).length + (r.extraOnLive || []).length, medium: flaggedEls + unpairedEls }
}

/**
 * Compares counts with a baseline.
 *
 * @param {Object<string, {high: number, medium: number}|{error: true}>} counts This run, per board.
 * @param {Object<string, {high: number, medium: number}|{error: true}>} baseline The committed counts, per board.
 * @return {{worse: Array<string>, better: Array<string>, fresh: Array<string>}} What rose (fails the gate), what fell
 *   (to commit as the new baseline) and the boards the baseline does not hold yet.
 */
export function compareCounts(counts, baseline) {
	const worse = [], better = [], fresh = []
	for (const [board, base] of Object.entries(baseline)) {
		const now = counts[board]
		if (base.error) { if (now && !now.error) better.push(`${board}: measured now, the baseline could not`); continue }
		if (!now || now.error) { worse.push(`${board}: not measured (the baseline has high ${base.high}, medium ${base.medium})`); continue }
		for (const k of ['high', 'medium']) {
			if (now[k] > base[k]) worse.push(`${board}: ${k} ${base[k]} -> ${now[k]}`)
			else if (now[k] < base[k]) better.push(`${board}: ${k} ${base[k]} -> ${now[k]}`)
		}
	}
	for (const board of Object.keys(counts)) if (!(board in baseline)) fresh.push(board)
	return { worse, better, fresh }
}

/**
 * The counts of every board in a run directory: each <Board>.json, and each board results.jsonl reports as failed.
 *
 * @param {string} dir The run directory.
 * @return {Object<string, {high: number, medium: number}|{error: true}>} The counts, per board.
 */
export function runCounts(dir) {
	const counts = {}
	const results = path.join(dir, 'results.jsonl')
	if (fs.existsSync(results)) {
		for (const line of fs.readFileSync(results, 'utf8').split('\n')) {
			try { const r = JSON.parse(line); if (r.board) counts[r.board] = { error: true } } catch { /* not a result line */ }
		}
	}
	for (const f of fs.readdirSync(dir).filter((x) => /^[A-Za-z][A-Za-z0-9-]*(~[a-z0-9-]+)?\.json$/.test(x) && !['counts.json', 'baseline.json'].includes(x)).sort()) {
		const raw = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))
		if (!raw.counts || !raw.components) continue
		counts[f.replace(/\.json$/, '')] = boardCounts(raw)
	}
	return counts
}

function main(argv) {
	const dir = argv[0]
	const opt = (k) => { const i = argv.indexOf(`--${k}`); return i >= 0 ? argv[i + 1] : null }
	if (!dir || !fs.existsSync(dir)) { console.error('usage: gate.mjs <rundir> [--baseline <file>] [--write <file>] [--summary <file.md>]'); return 2 }
	const counts = runCounts(dir)
	const baseFile = opt('baseline')
	const baseline = baseFile && fs.existsSync(baseFile) ? JSON.parse(fs.readFileSync(baseFile, 'utf8')).boards || {} : null
	const cmp = baseline ? compareCounts(counts, baseline) : null
	const cell = (c) => (c ? (c.error ? 'not measured' : `${c.high} / ${c.medium}`) : '-')
	const md = ['| board | high / medium | baseline |', '|---|---|---|']
	for (const b of Object.keys(counts).sort()) md.push(`| ${b} | ${cell(counts[b])} | ${baseline ? cell(baseline[b]) : '-'} |`)
	md.push('', 'high: components flagged, missing or extra on live. medium: elements (buttons, fields, chips, rows) flagged, missing or extra.')
	if (cmp) {
		md.push('', cmp.worse.length ? `**Above the baseline:** ${cmp.worse.join('; ')}` : 'No board is above its baseline.')
		if (cmp.better.length) md.push('', `Below the baseline (commit the new counts): ${cmp.better.join('; ')}`)
		if (cmp.fresh.length) md.push('', `Not in the baseline yet: ${cmp.fresh.join(', ')}`)
	}
	fs.writeFileSync(path.join(dir, 'counts.json'), JSON.stringify({ boards: counts }, null, 1) + '\n')
	fs.writeFileSync(path.join(dir, 'counts.md'), md.join('\n') + '\n')
	if (opt('summary')) fs.appendFileSync(opt('summary'), md.join('\n') + '\n')
	if (opt('write')) fs.writeFileSync(opt('write'), JSON.stringify({ boards: counts }, null, 1) + '\n')
	console.log(md.join('\n'))
	return cmp && cmp.worse.length ? 1 : 0
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) process.exitCode = main(process.argv.slice(2))
