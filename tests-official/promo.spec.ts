import { expect, test } from '@playwright/test'
// Runs against a served copy of tierra-automation-site (OFFICIAL_BASE, e.g. http://127.0.0.1:8090 or https://tierraautomation.in)
const BASE = process.env.OFFICIAL_BASE || 'http://127.0.0.1:8090'
const shadow = (page: import('@playwright/test').Page) => page.locator('#tierra-santa-promo')

for (const path of ['/', '/academy/', '/academy/courses/']) {
  test(`floating Santa icon on ${path}: visible, sized, bottom-right, links to /santa/`, async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('response', (r) => { if (r.status() >= 400 && r.url().includes('santa')) errors.push(`${r.status()} ${r.url()}`) })
    await page.addInitScript(() => sessionStorage.setItem('tierra-santa-popup-seen', '1'))
    await page.goto(BASE + path)
    const fab = shadow(page).locator('a.fab')
    await expect(fab).toBeVisible({ timeout: 8000 })
    await expect(fab).toContainText('TALK WITH SANTA')
    await expect(fab).toContainText('Limited Stock Available')
    const img = shadow(page).locator('img.santa')
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.naturalWidth), { timeout: 15000 }).toBeGreaterThan(0)
    const box = { height: await img.evaluate((i: HTMLImageElement) => i.offsetHeight) } // layout size, ignores bob rotation
    const vp = page.viewportSize()!
    const mobile = vp.width < 768
    // requested icon size: ~150–180px desktop, ~90–110px mobile (bob animation can shift ±a few px)
    expect(box.height).toBeGreaterThanOrEqual(mobile ? 90 : 150)
    expect(box.height).toBeLessThanOrEqual(mobile ? 112 : 182)
    const fabBox = (await fab.boundingBox())!
    expect(fabBox.x + fabBox.width).toBeLessThanOrEqual(vp.width)
    expect(fabBox.y + fabBox.height).toBeLessThanOrEqual(vp.height)
    expect(fabBox.x).toBeGreaterThan(vp.width / 2)
    await expect(fab).toHaveAttribute('href', '/santa/')
    expect(errors).toEqual([])
  })
}

test('popup appears after ~5s, once per session, with working buttons', async ({ page }) => {
  await page.goto(BASE + '/')
  const dlg = shadow(page).getByRole('dialog')
  await page.waitForTimeout(3000)
  await expect(dlg).toHaveCount(0)
  await expect(dlg).toBeVisible({ timeout: 6000 })
  await expect(dlg).toContainText('Wait… Santa Can Talk?!')
  await expect(dlg).toContainText('Meet our AI-powered Talking & Gifting Santa. Make this Christmas unforgettable.')
  await expect(dlg).toContainText('Limited Santas Available')
  await expect(dlg.getByRole('link', { name: 'Explore Talking Santa' })).toHaveAttribute('href', '/santa/')
  await expect(dlg.getByRole('link', { name: 'Book Now' })).toHaveAttribute('href', '/santa/#book')
  await dlg.locator('[data-act="close"]').click()
  await expect(dlg).toHaveCount(0)
  await expect(shadow(page).locator('a.fab')).toBeVisible() // icon stays after closing
  await page.reload()
  await page.waitForTimeout(7000)
  await expect(shadow(page).getByRole('dialog')).toHaveCount(0) // not again this session
})

test('popup closes with Escape and Book Now opens the Santa booking section', async ({ page }) => {
  await page.goto(BASE + '/')
  const dlg = shadow(page).getByRole('dialog')
  await expect(dlg).toBeVisible({ timeout: 15000 })
  await page.keyboard.press('Escape')
  await expect(dlg).toHaveCount(0)
  await page.evaluate(() => sessionStorage.removeItem('tierra-santa-popup-seen'))
  await page.reload()
  await expect(shadow(page).getByRole('dialog')).toBeVisible({ timeout: 15000 })
  await shadow(page).getByRole('dialog').getByRole('link', { name: 'Book Now' }).click()
  await expect(page).toHaveURL(/\/santa\/#book$/)
  await expect(page.locator('#book form')).toBeVisible({ timeout: 15000 })
  await expect(page.locator('#tierra-santa-promo')).toHaveCount(0) // not injected on the Santa page
})

test('Santa icon click opens the Santa page, which loads cleanly under /santa/', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`) })
  await page.addInitScript(() => { sessionStorage.setItem('tierra-santa-popup-seen', '1'); sessionStorage.setItem('tws-intro-seen', '1') })
  await page.goto(BASE + '/')
  await shadow(page).locator('a.fab').click()
  await expect(page).toHaveURL(/\/santa\/$/)
  await expect(page.locator('h1')).toContainText('TALK WITH SANTA')
  await page.locator('#demo').scrollIntoViewIfNeeded()
  await expect.poll(() => page.getByTestId('promo-gift-reveal').evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime > 0), { timeout: 15000 }).toBe(true)
  await page.waitForLoadState('networkidle')
  expect(errors, errors.join('\n')).toEqual([])
})

test('mobile menu of the Tierra site stays above the Santa icon', async ({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, 'mobile only')
  await page.addInitScript(() => sessionStorage.setItem('tierra-santa-popup-seen', '1'))
  await page.goto(BASE + '/')
  await expect(shadow(page).locator('a.fab')).toBeVisible({ timeout: 8000 })
  const z = await page.evaluate(() => getComputedStyle(document.querySelector('#tierra-santa-promo')!.shadowRoot!.querySelector('.fab')!).zIndex)
  expect(Number(z)).toBeLessThan(45)
})
