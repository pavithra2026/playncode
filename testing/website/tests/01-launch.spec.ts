import { test, expect } from '../support/fixtures'

test.describe('Launch & page load', () => {
  test('[WEB-001] Home page responds with HTTP 200', async ({ site }) => {
    const res = await site.goto('/')
    expect(res?.status()).toBe(200)
  })

  test('[WEB-002] Home page is served as text/html with UTF-8', async ({ page }) => {
    const res = await page.goto('/')
    expect(res?.headers()['content-type']).toMatch(/text\/html/)
    expect(await page.evaluate(() => document.characterSet)).toBe('UTF-8')
  })

  test('[WEB-003] React app mounts into #root', async ({ site, page }) => {
    await site.goto('/')
    expect(await page.locator('#root').evaluate((el) => el.childElementCount)).toBeGreaterThan(0)
  })

  test('[WEB-004] Exactly one h1 with the hero headline', async ({ site, page }) => {
    await site.goto('/')
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toHaveText('Learn to code in minutes, not hours.')
  })

  test('[WEB-005] Page sections render in the documented order', async ({ site, page }) => {
    await site.goto('/')
    const ids = await page.locator('main > section').evaluateAll((s) => s.map((e) => e.id))
    expect(ids).toEqual(['top', 'problem', 'how-it-works', 'features', 'courses', 'try', 'technology', 'faq', 'download'])
  })

  test('[WEB-006] Header, main and footer landmarks are present', async ({ site, page }) => {
    await site.goto('/')
    await expect(page.getByRole('banner')).toHaveCount(1)
    await expect(page.getByRole('main')).toHaveCount(1)
    await expect(page.getByRole('contentinfo')).toHaveCount(1)
  })

  test('[WEB-007] No uncaught JavaScript errors during load', async ({ site, page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await site.goto('/')
    await page.waitForLoadState('load')
    expect(errors).toEqual([])
  })

  test('[WEB-008] No console errors during load and full scroll', async ({ site, page, consoleErrors }) => {
    await site.goto('/')
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)) }
    })
    await page.waitForLoadState('networkidle')
    expect(consoleErrors).toEqual([])
  })

  test('[WEB-009] No failed network requests (4xx/5xx) while loading the page', async ({ page }) => {
    const failed: string[] = []
    page.on('response', (r) => { if (r.status() >= 400) failed.push(`${r.status()} ${r.url()}`) })
    page.on('requestfailed', (r) => failed.push(`failed ${r.url()} ${r.failure()?.errorText}`))
    await page.goto('/')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForLoadState('networkidle')
    expect(failed).toEqual([])
  })

  test('[WEB-010] Page reaches the load event within 5 seconds', async ({ page }) => {
    const start = Date.now()
    await page.goto('/', { waitUntil: 'load' })
    expect(Date.now() - start).toBeLessThan(5000)
  })

  test('[WEB-011] Hero content is visible above the fold without scrolling', async ({ site, page }) => {
    await site.goto('/')
    await expect(page.locator('h1')).toBeInViewport()
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  test('[WEB-012] Reloading the page keeps it fully functional', async ({ site, page }) => {
    await site.goto('/')
    await page.reload()
    await expect(page.locator('h1')).toBeVisible()
    await expect(page.locator('main > section')).toHaveCount(9)
  })

  test('[WEB-013] Opening a deep link with a hash lands on that section', async ({ page }) => {
    await page.goto('/#faq')
    await expect(page.locator('section#faq h2')).toBeInViewport()
  })

  test('[WEB-014] Self-hosted web fonts load (Inter and Plus Jakarta Sans)', async ({ site, page }) => {
    await site.goto('/')
    await page.evaluate(() => document.fonts.ready)
    const ok = await page.evaluate(() => ({
      inter: document.fonts.check('16px "Inter Variable"'),
      jakarta: document.fonts.check('16px "Plus Jakarta Sans Variable"'),
    }))
    expect(ok).toEqual({ inter: true, jakarta: true })
  })

  test('[WEB-015] Back navigation after following an in-page anchor returns to the top', async ({ site, page }) => {
    await site.goto('/')
    await page.goto('/#courses')
    await page.goBack()
    await expect(page).toHaveURL(/\/$/)
  })
})
