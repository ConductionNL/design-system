// node --test scripts/screens/compdiff/aliases.test.mjs
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const { resolve } = createRequire(import.meta.url)('../../../preview/screens/aliases.js')
const MAP = { boards: { DqZaakTaken: 'DqCaseTasks', Kop: 'Header' }, ids: { 'dossiq/DqZaakTaken': 'dossiq/DqCaseTasks' } }

test('an old name, anchor, school key or id resolves to the new one', () => {
	assert.equal(resolve(MAP, 'DqZaakTaken'), 'DqCaseTasks')
	assert.equal(resolve(MAP, 'dossiq-DqZaakTaken'), 'dossiq-DqCaseTasks')
	assert.equal(resolve(MAP, 'dossiq/DqZaakTaken'), 'dossiq/DqCaseTasks')
	assert.equal(resolve(MAP, 'wilgenboom-Kop'), 'wilgenboom-Header')
})

test('a known board and an unknown name are kept', () => {
	assert.equal(resolve(MAP, 'DqZaakTaken', (k) => k === 'DqZaakTaken'), 'DqZaakTaken')
	assert.equal(resolve(MAP, 'DqNiets'), 'DqNiets')
	assert.equal(resolve(null, 'DqZaakTaken'), 'DqZaakTaken')
})

test('the published map is the source map', () => {
	const src = JSON.parse(fs.readFileSync(path.join(HERE, '../../../screens-src/board-aliases.json'), 'utf8'))
	const pub = JSON.parse(fs.readFileSync(path.join(HERE, '../../../preview/screens/board-aliases.json'), 'utf8'))
	assert.deepEqual(pub, src)
	assert.equal(resolve(src, 'TqEigenComponent'), 'TqOwnComponent')
	assert.equal(resolve(src, 'launchpad/LpVandaag'), 'launchpad/LpToday')
})
