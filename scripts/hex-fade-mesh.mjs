#!/usr/bin/env node
// Rewrites the hexagon mesh behind the Conduction hero bands (TodayFirst,
// LpCommercial, LpCommercialPhone) from a hard-edged tiled <pattern> into one
// seeded path of FULL hexagons that thins out by omitting hexagons, scattered,
// towards the left. Mirrors launchpad's src/utils/meshHexes.js, so the board
// and the app draw the same grid. Idempotent: re-running replaces its own output.
// Usage: node scripts/hex-fade-mesh.mjs
import { readFileSync, writeFileSync } from 'node:fs'

const SQRT3 = Math.sqrt(3)
const round = (v) => Math.round(v * 100) / 100

function cellNoise(row, col, seed = 0) {
	let h = (Math.imul(row + 1013, 374761393) ^ Math.imul(col + 7919, 668265263) ^ Math.imul(seed + 1, 2246822519)) >>> 0
	h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0
	h = (h ^ (h >>> 16)) >>> 0
	return h / 4294967296
}
const keepShare = (t, denseFrom = 0.7, exponent = 1.6) => (t >= denseFrom ? 1 : t <= 0 ? 0 : (t / denseFrom) ** exponent)

function meshHexPath({ width, height, radius = 32, originX = 20, originY = 6, denseFrom = 0.7, exponent = 1.6, seed = 7 }) {
	const colWidth = radius * SQRT3
	const rowHeight = radius * 1.5
	const half = (radius * SQRT3) / 2
	const rows = Math.ceil((height + radius) / rowHeight) + 1
	const cols = Math.ceil(width / colWidth) + 1
	let d = ''
	for (let row = -1; row <= rows; row++) {
		for (let col = -1; col <= cols; col++) {
			const x = originX + col * colWidth + (Math.abs(row) % 2 === 1 ? colWidth / 2 : 0)
			const y = originY + row * rowHeight
			if (x < -colWidth / 2 || x > width + colWidth / 2 || y < -radius || y > height + radius) continue
			const t = Math.min(1, Math.max(0, x / width))
			if (cellNoise(row, col, seed) >= keepShare(t, denseFrom, exponent)) continue
			const pts = [[x, y - radius], [x + half, y - radius / 2], [x + half, y + radius / 2], [x, y + radius], [x - half, y + radius / 2], [x - half, y - radius / 2]]
			d += 'M' + pts.map(([px, py]) => `${round(px)},${round(py)}`).join('L') + 'Z'
		}
	}
	return d
}

const jobs = [
	{ file: 'screens-src/conduction/TodayFirst.dc.html', id: 'cn-mesh-today', rect: /<rect width="720" height="300" fill="url\(#cn-mesh-today\)"><\/rect>/, opts: { width: 720, height: 300 }, translate: 0 },
	{ file: 'screens-src/conduction/LpCommercial.dc.html', id: 'cn-mesh-com', rect: /<rect width="720" height="300" fill="url\(#cn-mesh-com\)"><\/rect>/, opts: { width: 720, height: 300 }, translate: 0 },
	{ file: 'screens-src/conduction/LpCommercialPhone.dc.html', id: 'cn-mesh-comp', rect: /<rect x="200" width="190" height="120" fill="url\(#cn-mesh-comp\)"><\/rect>/, opts: { width: 390, height: 120 }, translate: 0 },
]

for (const { file, id, rect, opts } of jobs) {
	let src = readFileSync(file, 'utf8')
	const pattern = new RegExp(`\\s*<defs>\\s*<pattern id="${id}"[\\s\\S]*?</pattern>\\s*</defs>`)
	if (!pattern.test(src) || !rect.test(src)) {
		console.log(`skip ${file} (already converted or not found)`)
		continue
	}
	const path = `<path d="${meshHexPath(opts)}" fill="none" stroke="#1b3a75" stroke-width="1.5"></path>`
	src = src.replace(pattern, '').replace(rect, path)
	writeFileSync(file, src)
	console.log(`ok   ${file}`)
}
