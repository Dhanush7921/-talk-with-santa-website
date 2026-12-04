import { expect, test, type Page } from '@playwright/test'

/** Record window.open calls instead of navigating to WhatsApp. */
async function stubOpen(page: Page) {
  await page.addInitScript(() => {
    ;(window as unknown as { __opened: string[] }).__opened = []
    window.open = ((url: string) => { (window as unknown as { __opened: string[] }).__opened.push(String(url)); return null }) as typeof window.open
  })
}

function collectErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console: ${m.text()}`) })
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`) })
  return errors
}

test('loads under the GitHub Pages subpath with correct SEO and no errors', async ({ page }) => {
  const errors = collectErrors(page)
  await page.goto('./?nointro')
  await expect(page).toHaveTitle('Talk with Santa AI Bot | Tierra Automation | Christmas 2026')
  await expect(page.locator('h1')).toContainText('Santa Talks Back.')
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /og-image\.jpg$/)
  await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1)
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(2500)
  expect(errors, errors.join('\n')).toEqual([])
})

test('static SEO files and favicon are served', async ({ request }) => {
  for (const p of ['robots.txt', 'sitemap.xml', 'og-image.jpg', 'brand/icon-32.png', 'site.webmanifest', 'posters/limited-santas-960.avif']) {
    const r = await request.get(p)
    expect(r.status(), p).toBe(200)
  }
})

test('cinematic intro plays once per session, can be skipped and replayed', async ({ page }) => {
  await page.goto('./')
  const intro = page.getByTestId('intro')
  await expect(intro).toBeVisible()
  await page.getByRole('button', { name: /skip intro/i }).click()
  await expect(intro).toBeHidden({ timeout: 12000 })
  await page.reload()
  await page.waitForTimeout(800)
  await expect(page.getByTestId('intro')).toHaveCount(0)
  await page.getByRole('button', { name: /replay intro/i }).click()
  await expect(page.getByTestId('intro')).toBeVisible()
})

test('intro film plays and hands over to the homepage by itself', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByTestId('intro')).toBeVisible()
  await expect(page.getByTestId('intro')).toBeHidden({ timeout: 16000 })
  await expect(page.locator('h1')).toBeVisible()
})

test('intro video files are served in both orientations', async ({ request }) => {
  for (const p of ['video/intro-1080p.mp4', 'video/intro-portrait-1080.mp4', 'video/intro-poster.jpg']) {
    const r = await request.get(p)
    expect(r.status(), p).toBe(200)
  }
})

test('day/night theme switch toggles, animates and is remembered', async ({ page }) => {
  await page.goto('./?nointro')
  const sw = page.getByRole('switch', { name: /theme/i })
  const html = page.locator('html')
  const isDark = () => html.evaluate((el) => el.classList.contains('dark'))
  const startDark = await isDark()
  await sw.click()
  await expect.poll(isDark).toBe(!startDark)
  await expect(sw).toHaveAttribute('aria-checked', String(!startDark))
  expect(await page.evaluate(() => localStorage.getItem('tws-theme'))).toBe(startDark ? 'light' : 'dark')
  await page.reload()
  await expect.poll(isDark).toBe(!startDark)
  await expect(page.getByTestId('winter-backdrop')).toBeAttached()
})

test('3D Santa renders on a WebGL canvas and snow never blocks clicks', async ({ page }) => {
  await page.goto('./?nointro')
  const hero = page.locator('#home [role="img"] canvas').first()
  await expect(hero).toBeVisible({ timeout: 15000 })
  const snow = page.getByTestId('global-snow')
  await expect(snow).toHaveCSS('pointer-events', 'none')
  // a button underneath the snow layer must still be clickable
  await page.getByRole('link', { name: /reserve your santa/i }).first().click()
  await expect(page).toHaveURL(/#book$/)
})

test('WebGL fallback shows static artwork', async ({ page }) => {
  await page.goto('./?nointro&nowebgl')
  await expect(page.getByAltText(/Illustrated Santa offering a gift/)).toBeVisible()
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('booking form validates and opens a pre-filled WhatsApp enquiry', async ({ page }) => {
  await stubOpen(page)
  await page.goto('./?nointro#book')
  const form = page.locator('form')
  await form.getByRole('button', { name: /continue on whatsapp/i }).click()
  await expect(form.getByText('Please enter your full name.')).toBeVisible()
  await expect(form.getByText(/valid 10-digit/)).toBeVisible()
  await expect(form.getByLabel('Full name')).toBeFocused()

  await form.getByLabel('Full name').fill('Priya Sharma')
  await form.getByLabel('Mobile number').fill('98765 43210')
  await form.getByLabel('Location').fill('Visakhapatnam')
  await expect(form.getByLabel(/quantity/i)).toHaveCount(0)
  await expect(form.getByLabel(/intended use/i)).toHaveCount(0)
  await form.getByLabel('Additional message (optional)').fill('Need it by <b>20 Dec</b> & setup help')
  await form.getByRole('button', { name: /continue on whatsapp/i }).click()

  const opened = await page.evaluate(() => (window as unknown as { __opened: string[] }).__opened)
  expect(opened).toHaveLength(1)
  const url = new URL(opened[0])
  expect(url.origin + url.pathname).toBe('https://wa.me/919100011109')
  const text = url.searchParams.get('text')!
  expect(text).toContain('Name: Priya Sharma')
  expect(text).toContain('Mobile: 9876543210')
  expect(text).toContain('Location: Visakhapatnam')
  expect(text).toContain('Message: Need it by')
  expect(text).not.toContain('<b>')
  await expect(page.getByRole('status')).toContainText('tap Send in WhatsApp')
  await expect(page.getByRole('status')).toContainText('subject to confirmation')
})

test('call and WhatsApp links are correct', async ({ page }) => {
  await page.goto('./?nointro')
  await expect(page.locator('a[href="tel:+919100011109"]').first()).toBeAttached()
  const wa = page.locator('a[href^="https://wa.me/919100011109"]').first()
  await expect(wa).toHaveAttribute('rel', /noopener/)
})

test('gallery: 8 posters, lightbox navigation, zoom and close', async ({ page }) => {
  await page.goto('./?nointro#gallery')
  const masonry = page.locator('#gallery ul.columns-1 > li')
  await expect(masonry).toHaveCount(8)
  await masonry.first().getByRole('button').click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('1 / 8')
  await page.keyboard.press('ArrowRight')
  await expect(dialog).toContainText('2 / 8')
  await dialog.getByRole('button', { name: 'Zoom in' }).click()
  await expect(dialog.getByRole('button', { name: 'Zoom out' })).toBeEnabled()
  const img = dialog.locator('img')
  await expect(img).toHaveJSProperty('complete', true)
  expect(await img.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0)
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await page.getByRole('button', { name: /pause marquee/i }).click()
  await expect(page.getByRole('button', { name: /play marquee/i })).toBeVisible()
})

test('video section shows an honest coming-soon state (no broken player)', async ({ page }) => {
  await page.goto('./?nointro#video')
  await expect(page.locator('#video')).toContainText('Product demo coming soon')
  await expect(page.locator('#video video')).toHaveCount(0)
})

test('Christmas countdown targets 25 Dec 2026 IST', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-24T12:00:00+05:30'))
  await page.goto('./?nointro#stock')
  await expect(page.getByRole('timer')).toHaveAttribute('aria-label', '0 days, 12 hours, 0 minutes until Christmas Day')
})

test('every in-page link points to an existing section', async ({ page }) => {
  await page.goto('./?nointro')
  const hrefs = await page.$$eval('a[href^="#"]', (as) => [...new Set(as.map((a) => a.getAttribute('href')!))])
  for (const h of hrefs) {
    if (h === '#') continue
    expect(await page.locator(h).count(), h).toBeGreaterThan(0)
  }
})

test('no horizontal overflow', async ({ page }) => {
  await page.goto('./?nointro')
  await page.waitForTimeout(1000)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})

test('navigation works (desktop dropdown / mobile sheet)', async ({ page, isMobile }, info) => {
  await page.goto('./?nointro')
  if (isMobile || info.project.name === 'tablet') {
    await page.getByRole('button', { name: 'Open menu' }).click()
    const sheet = page.locator('#mobile-sheet')
    await expect(sheet).toBeVisible()
    await sheet.getByRole('link', { name: 'Gallery' }).click()
    await expect(page).toHaveURL(/#gallery$/)
    await expect(sheet).toBeHidden({ timeout: 10000 })
  } else {
    await page.getByRole('button', { name: 'Meet Santa' }).hover()
    await expect(page.locator('#dd')).toHaveClass(/open/)
    await expect(page.locator('#p-meet')).toHaveAttribute('data-state', 'active')
    await page.getByRole('button', { name: 'Features' }).hover()
    await expect(page.locator('#p-features')).toHaveAttribute('data-state', 'active')
    await page.locator('#p-features').getByRole('link', { name: /limited stock/i }).click()
    await expect(page).toHaveURL(/#stock$/)
  }
})

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })
  test('skips the intro and shows content immediately', async ({ page }) => {
    await page.goto('./')
    await page.waitForTimeout(600)
    await expect(page.getByTestId('intro')).toHaveCount(0)
    await expect(page.locator('#meet .reveal').first()).toHaveCSS('opacity', '1')
  })
})
