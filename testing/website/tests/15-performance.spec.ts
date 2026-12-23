import { test, expect } from '../support/fixtures'

/**
 * Front-end performance budgets measured in the browser against the local production build.
 * Localhost timings exclude real network latency; they catch regressions in bundle size,
 * render cost and layout stability, not field performance.
 */
test.describe('Performance UX', () => {
  test('[WEB-290] Navigation Timing: DOMContentLoaded < 2 s and load < 3 s', async ({ page }, testInfo) => {
    await page.goto('/', { waitUntil: 'load' })
    const t = await page.evaluate(() => {
      const n = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming
      return { ttfb: n.responseStart, dcl: n.domContentLoadedEventEnd, load: n.loadEventEnd }
    })
    await testInfo.attach('navigation-timing.json', { body: JSON.stringify(t), contentType: 'application/json' })
    expect(t.dcl).toBeLessThan(2000)
    expect(t.load).toBeLessThan(3000)
  })

  test('[WEB-291] Largest Contentful Paint is under 2.5 s', async ({ page, browserName }, testInfo) => {
    test.skip(browserName === 'webkit', 'WebKit does not expose largest-contentful-paint entries')
    await page.goto('/', { waitUntil: 'load' })
    const lcp = await page.evaluate(() => new Promise<number>((resolve) => {
      let v = 0
      new PerformanceObserver((l) => { for (const e of l.getEntries()) v = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true })
      setTimeout(() => resolve(v), 1500)
    }))
    await testInfo.attach('lcp-ms.txt', { body: String(lcp), contentType: 'text/plain' })
    expect(lcp).toBeGreaterThan(0)
    expect(lcp).toBeLessThan(2500)
  })

  test('[WEB-292] Cumulative Layout Shift during load and scroll is below 0.1', async ({ page, browserName }, testInfo) => {
    test.skip(browserName !== 'chromium', 'layout-shift entries are only implemented in Chromium')
    await page.goto('/', { waitUntil: 'load' })
    const cls = await page.evaluate(async () => {
      let total = 0
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) total += e.value
      }).observe({ type: 'layout-shift', buffered: true })
      for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)) }
      await new Promise((r) => setTimeout(r, 500))
      return total
    })
    await testInfo.attach('cls.txt', { body: String(cls), contentType: 'text/plain' })
    expect(cls).toBeLessThan(0.1)
  })

  test('[WEB-293] JavaScript budget: one entry chunk of at most 350 KB uncompressed', async ({ page, request }) => {
    await page.goto('/', { waitUntil: 'load' })
    const js = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name).filter((n) => n.endsWith('.js')))
    expect(js).toHaveLength(1)
    const size = (await (await request.get(js[0])).body()).length
    expect(size).toBeLessThanOrEqual(350 * 1024)
  })

  test('[WEB-294] Initial page weight (HTML+CSS+JS+fonts+eager images) is under 1.5 MB', async ({ page, request }, testInfo) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const urls = await page.evaluate(() => [location.href, ...performance.getEntriesByType('resource').map((e) => e.name)])
    let total = 0
    const sizes: Record<string, number> = {}
    for (const u of new Set(urls)) { const n = (await (await request.get(u)).body()).length; sizes[u] = n; total += n }
    await testInfo.attach('page-weight.json', { body: JSON.stringify({ total, sizes }, null, 2), contentType: 'application/json' })
    expect(total).toBeLessThan(1.5 * 1024 * 1024)
  })
})
