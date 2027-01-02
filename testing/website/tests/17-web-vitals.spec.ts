import { expect, test } from '../support/fixtures'

/**
 * Core Web Vitals and slow-network loading, measured through Chrome's DevTools protocol with the same
 * throttling Lighthouse uses for phones: 150 ms round trips, 1.6 Mbit/s down, CPU 4x slower.
 */
test.describe('Web vitals on a slow phone', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'needs the Chrome DevTools protocol')
  test.use({ viewport: { width: 412, height: 823 } })

  test.beforeEach(async ({ page }) => {
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.setCacheDisabled', { cacheDisabled: true })
    await cdp.send('Network.emulateNetworkConditions', {
      offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8,
    })
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  })

  test('[PERF-281] LCP, CLS and blocking time stay within the limits', async ({ page }) => {
    await page.addInitScript(() => {
      const v = { lcp: 0, cls: 0, tbt: 0, fcp: 0, tasks: [] as number[][] }
      Object.assign(window, { vitals: v })
      new PerformanceObserver((l) => { for (const e of l.getEntries()) v.lcp = e.startTime }).observe({ type: 'largest-contentful-paint', buffered: true })
      new PerformanceObserver((l) => {
        for (const e of l.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!e.hadRecentInput) v.cls += e.value
      }).observe({ type: 'layout-shift', buffered: true })
      new PerformanceObserver((l) => { for (const e of l.getEntries()) v.tasks.push([e.startTime, e.duration]) }).observe({ type: 'longtask', buffered: true })
      new PerformanceObserver((l) => { for (const e of l.getEntriesByName('first-contentful-paint')) v.fcp = e.startTime }).observe({ type: 'paint', buffered: true })
    })
    await page.goto('/', { waitUntil: 'load' })
    await page.waitForTimeout(4000)
    const v = await page.evaluate(() => (window as unknown as { vitals: { lcp: number; cls: number; tbt: number; fcp: number; tasks: number[][] } }).vitals)
    expect(v.fcp, 'first content was measured').toBeGreaterThan(0)
    // As Lighthouse defines it: what long tasks take beyond 50 ms, counted from the first content on the screen
    for (const [start, duration] of v.tasks) v.tbt += Math.max(0, start + duration - Math.max(start, v.fcp) - 50)
    console.log(`LCP ${Math.round(v.lcp)} ms, CLS ${v.cls.toFixed(3)}, TBT ${Math.round(v.tbt)} ms`)
    expect(v.lcp, 'LCP was measured').toBeGreaterThan(0)
    expect(v.lcp, 'LCP (ms)').toBeLessThan(2500)
    expect(v.cls, 'CLS').toBeLessThan(0.1)
    expect(v.tbt, 'TBT (ms)').toBeLessThan(200)
  })

  test('[PERF-282] Hero text is visible within 4 s on Slow 4G', async ({ page }) => {
    const start = Date.now()
    await page.goto('/', { waitUntil: 'commit' })
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const ms = Date.now() - start
    console.log(`hero visible after ${ms} ms`)
    expect(ms).toBeLessThan(4000)
  })
})
