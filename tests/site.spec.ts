import { expect, test, type Page } from '@playwright/test'

async function stubOpen(page: Page) {
  await page.addInitScript(() => {
    ;(window as unknown as { __opened: string[] }).__opened = []
    window.open = ((url: string) => { (window as unknown as { __opened: string[] }).__opened.push(String(url)); return null }) as typeof window.open
  })
}
const videoState = (page: Page) => page.evaluate(() => [...document.querySelectorAll<HTMLVideoElement>('[data-testid^="promo-"]')].map((v) => ({ id: v.dataset.testid, paused: v.paused, t: v.currentTime })))

test('loads under the GitHub Pages subpath with SEO and no errors', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`) })
  await page.goto('./?nointro')
  await expect(page).toHaveTitle('Talk with Santa AI Bot | Tierra Automation | Christmas 2026')
  await expect(page.locator('h1')).toContainText('TALK WITH SANTA')
  await expect(page.locator('h1')).toContainText('This Christmas, Magic Talks Back.')
  await expect(page.getByText('Tierra Automation presents')).toBeVisible()
  await page.waitForLoadState('networkidle')
  expect(errors, errors.join('\n')).toEqual([])
})

test('no 3D / WebGL is used; snow is a 2D canvas that never blocks clicks', async ({ page }) => {
  await page.goto('./?nointro')
  expect(await page.evaluate(() => document.querySelectorAll('canvas').length)).toBe(1)
  await expect(page.getByTestId('snow')).toHaveCSS('pointer-events', 'none')
  await page.locator('#home').getByRole('link', { name: /book your santa/i }).click()
  await expect(page).toHaveURL(/#book$/)
})

test('static assets, promo videos and posters are served', async ({ request }) => {
  // Under tierraautomation.in/santa/ the root site's robots.txt applies, so the sub-build ships none.
  if (!/\/santa\/$/.test(process.env.SITE_URL || '')) expect((await request.get('robots.txt')).status()).toBe(200)
  for (const p of ['sitemap.xml', 'og-image.jpg', 'video/promo-gift-reveal.mp4', 'video/promo-santa-answers.mp4', 'video/promo-gift-reveal-poster.webp', 'video/intro-720p30.mp4', 'video/intro-1080p30.mp4', 'video/intro-1080p60.mp4', 'video/intro-portrait-720p30.mp4', 'video/intro-portrait-1080p30.mp4', 'video/intro-poster.jpg', 'img/bg-hero-1672.avif', 'img/santa-gold-1024.webp', 'posters/limited-santas-480.webp']) {
    expect((await request.get(p)).status(), p).toBe(200)
  }
})

test.describe('hero promo videos', () => {
  test('video 2 (gift reveal) plays first, muted, and only one video plays at a time', async ({ page }) => {
    await page.goto('./?nointro')
    await page.locator('#demo').scrollIntoViewIfNeeded()
    await expect.poll(async () => (await videoState(page))[0].paused, { timeout: 15000 }).toBe(false)
    const s = await videoState(page)
    expect(s[0].id).toBe('promo-gift-reveal')
    expect(s[1].paused).toBe(true)
    expect(await page.getByTestId('promo-gift-reveal').evaluate((v: HTMLVideoElement) => v.muted)).toBe(true)
    expect(await page.getByTestId('promo-gift-reveal').evaluate((v: HTMLVideoElement) => v.videoWidth / v.videoHeight)).toBeCloseTo(9 / 16, 2)
  })

  test('alternates automatically to video 1 when video 2 ends, then back', async ({ page }) => {
    await page.goto('./?nointro')
    await page.locator('#demo').scrollIntoViewIfNeeded()
    await expect.poll(async () => (await videoState(page))[0].paused, { timeout: 15000 }).toBe(false)
    await page.getByTestId('promo-gift-reveal').evaluate((v: HTMLVideoElement) => { v.currentTime = v.duration - 0.3 })
    await expect.poll(async () => (await videoState(page))[1].paused, { timeout: 10000 }).toBe(false)
    expect((await videoState(page))[0].paused).toBe(true)
    await expect(page.getByRole('tab', { name: /Video 2/ })).toHaveAttribute('aria-selected', 'true')
    await page.getByTestId('promo-santa-answers').evaluate((v: HTMLVideoElement) => { v.currentTime = v.duration - 0.3 })
    await expect(page.getByRole('tab', { name: /Video 1/ })).toHaveAttribute('aria-selected', 'true', { timeout: 10000 })
  })

  test('play/pause, sound and manual switching controls work', async ({ page }) => {
    await page.goto('./?nointro')
    await page.locator('#demo').scrollIntoViewIfNeeded()
    await expect.poll(async () => (await videoState(page))[0].paused, { timeout: 15000 }).toBe(false)
    await page.getByTestId('video-toggle').click()
    await expect.poll(async () => (await videoState(page))[0].paused).toBe(true)
    await page.getByTestId('video-toggle').click()
    await expect.poll(async () => (await videoState(page))[0].paused).toBe(false)
    await page.getByTestId('video-sound').click()
    expect(await page.getByTestId('promo-gift-reveal').evaluate((v: HTMLVideoElement) => v.muted)).toBe(false)
    await page.getByRole('button', { name: 'Next video' }).click()
    await expect.poll(async () => { const s = await videoState(page); return [s[0].paused, s[1].paused] }).toEqual([true, false])
  })

  test('pauses when scrolled out of view and when the tab is hidden', async ({ page }) => {
    await page.goto('./?nointro')
    await page.locator('#demo').scrollIntoViewIfNeeded()
    await expect.poll(async () => (await videoState(page))[0].paused, { timeout: 15000 }).toBe(false)
    await page.locator('#book').scrollIntoViewIfNeeded()
    await expect.poll(async () => (await videoState(page)).every((v) => v.paused), { timeout: 8000 }).toBe(true)
    await page.locator('#demo').scrollIntoViewIfNeeded()
    await expect.poll(async () => (await videoState(page))[0].paused, { timeout: 8000 }).toBe(false)
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')) })
    await expect.poll(async () => (await videoState(page)).every((v) => v.paused), { timeout: 8000 }).toBe(true)
  })

  test('hero videos wait for the intro to finish', async ({ page }) => {
    await page.goto('./')
    await expect(page.getByTestId('intro')).toBeVisible()
    await page.waitForTimeout(1500)
    expect((await videoState(page)).every((v) => v.paused)).toBe(true)
    await page.getByRole('button', { name: /skip intro/i }).click()
    await expect(page.getByTestId('intro')).toBeHidden({ timeout: 12000 })
    await page.locator('#demo').scrollIntoViewIfNeeded()
    await expect.poll(async () => (await videoState(page))[0].paused, { timeout: 15000 }).toBe(false)
  })
})

test('intro plays once per session, can be skipped and replayed', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByTestId('intro')).toBeVisible()
  await page.getByRole('button', { name: /skip intro/i }).click()
  await expect(page.getByTestId('intro')).toBeHidden({ timeout: 12000 })
  await page.reload()
  await page.waitForTimeout(800)
  await expect(page.getByTestId('intro')).toHaveCount(0)
  await page.getByRole('button', { name: /replay intro/i }).click()
  await expect(page.getByTestId('intro')).toBeVisible()
})

test('intro plays a rendition suited to the screen and hands over smoothly', async ({ page }) => {
  await page.goto('./')
  const v = page.getByTestId('intro-video')
  await expect(v).toBeAttached()
  const src = await v.getAttribute('src')
  const vp = page.viewportSize()!
  expect(src).toMatch(vp.height > vp.width ? /intro-portrait-(720|1080)p30\.mp4$/ : /intro-(720p30|1080p30|1080p60)\.mp4$/)
  await expect.poll(() => v.evaluate((el: HTMLVideoElement) => el.currentTime), { timeout: 15000 }).toBeGreaterThan(0.5)
  // hero entrance waits behind the intro
  expect(await page.locator('#home').getAttribute('data-intro')).toBe('on')
  await page.getByRole('button', { name: /skip intro/i }).click()
  await expect(page.getByTestId('intro')).toBeHidden({ timeout: 12000 })
  expect(await page.locator('#home').getAttribute('data-intro')).toBe('off')
  await expect(page.locator('body')).not.toHaveClass(/no-scroll/)
})

test('intro falls back gracefully when the video cannot load', async ({ page }) => {
  await page.route('**/video/intro-*.mp4', (r) => r.abort())
  await page.goto('./')
  await expect(page.getByTestId('intro-lite')).toBeVisible({ timeout: 10000 })
  await expect(page.getByTestId('intro')).toBeHidden({ timeout: 12000 })
  await expect(page.locator('h1')).toBeVisible()
})

test('LIMITED SANTAS / HURRY UP is highlighted', async ({ page }) => {
  await page.goto('./?nointro')
  await expect(page.getByTestId('hurry').first()).toContainText(/Limited Santas Available/i)
  await expect(page.getByTestId('hurry').first()).toContainText(/Hurry up/i)
  expect(await page.getByTestId('hurry').count()).toBeGreaterThanOrEqual(3)
  await expect(page.getByRole('note', { name: /hurry up/i }).first()).toBeAttached()
})

test('booking form: only 4 fields, validates and opens a pre-filled WhatsApp enquiry', async ({ page }) => {
  await stubOpen(page)
  await page.goto('./?nointro#book')
  const form = page.locator('#book form')
  expect(await form.locator('input, textarea, select').count()).toBe(4)
  await form.getByRole('button', { name: /send whatsapp enquiry/i }).click()
  await expect(form.getByText('Please enter your full name.')).toBeVisible()
  await expect(form.getByLabel('Full name')).toBeFocused()
  await form.getByLabel('Full name').fill('Priya Sharma')
  await form.getByLabel('Mobile number').fill('98765 43210')
  await form.getByLabel('City / Location').fill('Visakhapatnam')
  await form.getByLabel('Message (optional)').fill('Need it by <b>20 Dec</b>')
  await form.getByRole('button', { name: /send whatsapp enquiry/i }).click()
  const opened = await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened)
  const url = new URL(opened[0])
  expect(url.origin + url.pathname).toBe('https://wa.me/919100011109')
  const text = url.searchParams.get('text')!
  expect(text).toContain('Name: Priya Sharma')
  expect(text).toContain('Mobile: 9876543210')
  expect(text).toContain('Location: Visakhapatnam')
  expect(text).not.toContain('<b>')
  await expect(page.getByRole('status')).toContainText('subject to confirmation')
})

test('call and WhatsApp links are correct', async ({ page }) => {
  await page.goto('./?nointro')
  await expect(page.locator('a[href="tel:+919100011109"]').first()).toBeAttached()
  await expect(page.locator('a[href^="https://wa.me/919100011109"]').first()).toHaveAttribute('rel', /noopener/)
  await expect(page.locator('a[href="https://tierraautomation.in/"]')).toBeAttached()
})

test('poster marquee keeps scrolling, can pause, and opens full-screen previews', async ({ page }) => {
  await page.goto('./?nointro#gallery')
  const track = page.locator('#poster-marquee ul').first()
  await expect(track.locator('li')).toHaveCount(16)
  const x0 = await track.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)
  await page.waitForTimeout(1200)
  const x1 = await track.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).m41)
  expect(x1).not.toBe(x0)
  await page.getByRole('button', { name: /pause scrolling/i }).click()
  await expect(page.locator('#poster-marquee')).toHaveClass(/marquee-paused/)
  // click a poster that is currently on screen (marquee paused)
  const buttons = track.getByRole('button')
  const vw = page.viewportSize()!.width
  let target = -1
  for (let i = 0; i < 8 && target < 0; i++) { const bb = await buttons.nth(i).boundingBox(); if (bb && bb.x > 0 && bb.x + bb.width < vw) target = i }
  await buttons.nth(Math.max(0, target)).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText(/\d \/ 8/)
  const first = await dialog.locator('p').first().innerText()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.locator('p').first()).not.toHaveText(first)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await page.getByRole('button', { name: /play scrolling/i }).click()
  await expect(page.locator('#poster-marquee')).not.toHaveClass(/marquee-paused/)
})

test('Christmas countdown targets 25 Dec 2026 IST', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-24T12:00:00+05:30'))
  await page.goto('./?nointro#stock')
  await expect(page.getByRole('timer')).toHaveAttribute('aria-label', '0 days, 12 hours, 0 minutes until Christmas Day')
})

test('floating nav links resolve, stay on screen and include the theme toggle', async ({ page }) => {
  await page.goto('./?nointro')
  const nav = page.getByRole('navigation', { name: 'Main' })
  for (const name of ['Home', 'Gallery', 'Demo', 'Book Now', 'Contact']) await expect(nav.getByRole('link', { name })).toBeVisible()
  await expect(nav.getByRole('switch', { name: /theme/i })).toBeVisible()
  const box = await nav.locator('> div').boundingBox()
  const vw = page.viewportSize()!.width
  expect(box!.x).toBeGreaterThanOrEqual(0)
  expect(box!.x + box!.width).toBeLessThanOrEqual(vw)
  const hrefs = await page.$$eval('a[href^="#"]', (as) => [...new Set(as.map((a) => a.getAttribute('href')!))])
  for (const h of hrefs) expect(await page.locator(h).count(), h).toBeGreaterThan(0)
})

test('no horizontal overflow', async ({ page }) => {
  await page.goto('./?nointro')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
})

test('theme switch toggles and is remembered', async ({ page }) => {
  await page.goto('./?nointro')
  const html = page.locator('html')
  const isDark = () => html.evaluate((el) => el.classList.contains('dark'))
  const start = await isDark()
  await page.getByRole('switch', { name: /theme/i }).click()
  await expect.poll(isDark).toBe(!start)
  await page.reload()
  await expect.poll(isDark).toBe(!start)
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('skips the intro and shows content immediately', async ({ page }) => {
    await page.goto('./')
    await page.waitForTimeout(600)
    await expect(page.getByTestId('intro')).toHaveCount(0)
    await expect(page.locator('#story .reveal').first()).toHaveCSS('opacity', '1')
  })
})
