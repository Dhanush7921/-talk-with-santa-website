// Renders the intro film frame-by-frame with a headless browser.
// usage: node tools/render-intro.mjs <width> <height> <fps> <outDir> [startFrame] [endFrame] [url]
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'
const [w, h, fps, out, s = '0', e, url = 'http://localhost:5199/-talk-with-santa-website/film.html'] = process.argv.slice(2)
const W = +w, H = +h, FPS = +fps
mkdirSync(out, { recursive: true })
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 })
page.on('pageerror', (err) => console.error('pageerror', err.message))
await page.goto(url)
await page.waitForFunction(() => window.__film?.ready, null, { timeout: 120000 })
const duration = await page.evaluate(() => window.__film.duration)
const total = Math.round(duration * FPS)
const end = e ? Math.min(+e, total) : total
const t0 = Date.now()
for (let f = +s; f < end; f++) {
  await page.evaluate((t) => window.__film.render(t), f / FPS)
  await page.screenshot({ path: `${out}/f${String(f).padStart(5, '0')}.jpg`, type: 'jpeg', quality: 95, timeout: 300000 })
  if (f % 20 === 0) console.log(`frame ${f}/${end} ${((Date.now() - t0) / 1000 / (f - +s + 1)).toFixed(2)}s/frame`)
}
await browser.close()
console.log('done', end - +s, 'frames in', ((Date.now() - t0) / 1000).toFixed(0), 's')
