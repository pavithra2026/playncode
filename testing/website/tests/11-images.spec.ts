import { test, expect } from '../support/fixtures'

async function scrollThrough(page: import('@playwright/test').Page) {
  await page.evaluate(async () => {
    for (let y = 0; y <= document.body.scrollHeight; y += 400) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 40)) }
  })
}

test.describe('Images', () => {
  test.beforeEach(async ({ site }) => { await site.goto('/') })

  test('[WEB-246] Every img element has an alt attribute', async ({ page }) => {
    const missing = await page.locator('img').evaluateAll((is: HTMLImageElement[]) => is.filter((i) => !i.hasAttribute('alt')).map((i) => i.getAttribute('src')))
    expect(missing).toEqual([])
  })

  test('[WEB-247] Content screenshots have descriptive alt text (≥ 15 characters)', async ({ page }) => {
    const short = await page.locator('img[src*="assets/"]:not([alt=""])').evaluateAll((is: HTMLImageElement[]) => is.filter((i) => i.alt.trim().length < 15).map((i) => i.alt))
    expect(short).toEqual([])
  })

  test('[WEB-248] No broken images after scrolling the whole page', async ({ page }) => {
    // Bring every rendered image into view (lazy images only load near the viewport; images
    // hidden with display:none at this breakpoint never load and are not "broken").
    const count = await page.locator('img').count()
    for (let i = 0; i < count; i++) {
      const img = page.locator('img').nth(i)
      if (await img.isVisible()) await img.scrollIntoViewIfNeeded()
    }
    await page.waitForLoadState('networkidle')
    await expect.poll(() => page.locator('img').evaluateAll((is: HTMLImageElement[]) => is
      .filter((i) => i.getClientRects().length > 0)
      .filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.src)), { timeout: 10_000 }).toEqual([])
  })

  test('[WEB-249] Every img declares width and height to avoid layout shift', async ({ page }) => {
    const missing = await page.locator('img').evaluateAll((is: HTMLImageElement[]) => is.filter((i) => !i.getAttribute('width') || !i.getAttribute('height')).map((i) => i.src))
    expect(missing).toEqual([])
  })

  test('[WEB-250] Below-the-fold images use loading="lazy"', async ({ page }) => {
    const eager = await page.locator('img').evaluateAll((is: HTMLImageElement[]) => {
      const fold = window.innerHeight * 1.5
      // an image whose URL is already used above the fold (e.g. the logo repeated in the footer) costs no extra request
      const aboveFold = new Set(is.filter((i) => i.getBoundingClientRect().top <= fold).map((i) => i.src))
      return is.filter((i) => i.getBoundingClientRect().top > fold && i.getAttribute('loading') !== 'lazy' && !aboveFold.has(i.src)).map((i) => i.src)
    })
    expect(eager).toEqual([])
  })

  test('[WEB-251] Lazy images are not downloaded before they approach the viewport', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'WebKit lazy-load thresholds differ; behaviour covered on Chromium and Firefox')
    const loaded = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /mascot-progress/.test(n)))
    expect(loaded).toEqual([])
  })

  test('[WEB-252] All raster content images are served as WebP', async ({ page }) => {
    const nonWebp = await page.locator('img').evaluateAll((is: HTMLImageElement[]) => is.map((i) => i.getAttribute('src') ?? '').filter((s) => !s.endsWith('.webp')))
    expect(nonWebp).toEqual([])
  })

  test('[WEB-253] Each image is at most 100 KB', async ({ page, request }) => {
    const srcs = await page.locator('img').evaluateAll((is: HTMLImageElement[]) => [...new Set(is.map((i) => i.getAttribute('src')!))])
    for (const s of srcs) {
      const res = await request.get(s)
      expect(res.status(), s).toBe(200)
      expect((await res.body()).length, s).toBeLessThanOrEqual(100 * 1024)
    }
  })

  test('[WEB-254] Decorative mascot images use empty alt so screen readers skip them', async ({ page }) => {
    const alts = await page.locator('img[src*="mascot"]').evaluateAll((is: HTMLImageElement[]) => is.map((i) => i.getAttribute('alt')))
    expect(alts.length).toBeGreaterThanOrEqual(3)
    expect(alts.every((a) => a === '')).toBe(true)
  })

  test('[WEB-255] Images keep their aspect ratio (rendered ratio equals intrinsic ratio)', async ({ page }) => {
    await scrollThrough(page)
    await page.waitForLoadState('networkidle')
    const off = await page.locator('img').evaluateAll((is: HTMLImageElement[]) => is
      .filter((i) => i.naturalWidth > 0 && i.getBoundingClientRect().width > 0)
      .filter((i) => getComputedStyle(i).objectFit === 'fill')
      .filter((i) => {
        // offsetWidth/Height ignore CSS rotation of the phone frames
        return Math.abs(i.offsetWidth / i.offsetHeight - i.naturalWidth / i.naturalHeight) > 0.03
      }).map((i) => i.src))
    expect(off).toEqual([])
  })
})
