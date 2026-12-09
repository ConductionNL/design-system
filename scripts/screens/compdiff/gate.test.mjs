import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { compareCounts, runCounts } from './gate.mjs'

test('a count above its baseline fails, a lower one is an improvement, a new board is listed', () => {
	const base = { A: { high: 2, medium: 5 }, B: { high: 0, medium: 1 }, C: { high: 1, medium: 1 } }
	const now = { A: { high: 3, medium: 4 }, B: { high: 0, medium: 1 }, C: { error: true }, D: { high: 0, medium: 0 } }
	const r = compareCounts(now, base)
	assert.deepEqual(r.worse, ['A: high 2 -> 3', 'C: not measured (the baseline has high 1, medium 1)'])
	assert.deepEqual(r.better, ['A: medium 5 -> 4'])
	assert.deepEqual(r.fresh, ['D'])
})

test('a board the baseline could not measure does not fail when it still cannot', () => {
	assert.deepEqual(compareCounts({ A: { error: true } }, { A: { error: true } }).worse, [])
})

test('a run directory counts its reports and the boards that failed', () => {
	const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'))
	fs.writeFileSync(path.join(dir, 'results.jsonl'), '{"board":"kvk-Header","error":1}\n{"board":"Ok"}\n')
	fs.writeFileSync(path.join(dir, 'Ok.json'), JSON.stringify({ board: 'Ok', counts: {}, components: [], elements: [], missingElements: [], extraElements: [], missingOnLive: [{ role: 'card', title: 'X', rect: { x: 0, y: 0, w: 10, h: 10 } }], extraOnLive: [] }))
	const counts = runCounts(dir)
	assert.deepEqual(counts['kvk-Header'], { error: true })
	assert.equal(counts.Ok.high, 1)
	assert.equal(counts.Ok.medium, 0)
	// The command line: no baseline passes; a baseline below this run fails.
	const gate = path.join(path.dirname(new URL(import.meta.url).pathname), 'gate.mjs')
	execFileSync('node', [gate, dir])
	const base = path.join(dir, 'base.json')
	fs.writeFileSync(base, JSON.stringify({ boards: { Ok: { high: 0, medium: 0 } } }))
	assert.throws(() => execFileSync('node', [gate, dir, '--baseline', base], { stdio: 'pipe' }))
	fs.rmSync(dir, { recursive: true })
})
