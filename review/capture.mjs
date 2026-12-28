// Review frames of the heartbeat boards: headless Chrome, own instance, frames every 100 ms over 2 s.
// Usage: node review/capture.mjs <base url>   (serve the repo root over http first)
import { createRequire } from 'node:module';
import fs from 'node:fs';
const require = createRequire(import.meta.url);
const { chromium } = require('/home/rubenlinde/.local/share/playwright-mcp/node_modules/playwright-core');

const base = process.argv[2] || 'http://127.0.0.1:8765';
const out = new URL('.', import.meta.url).pathname;
const boards = ['conduction-SignInAnimated', 'conduction-LpTodayAnimated'];
const sizes = [[1600, 960], [390, 844]];

const browser = await chromium.launch({ executablePath: '/opt/google/chrome/chrome', headless: true });
for (const board of boards) {
  for (const [w, h] of sizes) {
    for (const reduced of [false, true]) {
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: reduced ? 'reduce' : 'no-preference', deviceScaleFactor: 1 });
      const page = await ctx.newPage();
      await page.goto(`${base}/preview/screens/boards/${board}.html?ds=conduction`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(400);
      const tag = `${board}-${w}x${h}${reduced ? '-reduced' : ''}`;
      const frames = reduced ? 1 : 20;
      for (let i = 0; i < frames; i++) {
        await page.screenshot({ path: `${out}${tag}-f${String(i).padStart(2, '0')}.png`, fullPage: false });
        if (frames > 1) await page.waitForTimeout(100);
      }
      if (!reduced) await page.screenshot({ path: `${out}${tag}-full.png`, fullPage: true });
      await ctx.close();
    }
  }
}
await browser.close();
console.log('frames in', out, fs.readdirSync(out).filter(f => f.endsWith('.png')).length);
