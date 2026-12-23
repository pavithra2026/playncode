import { test, expect } from '../support/fixtures'

const meta = (name: string) => `meta[name="${name}"]`
const prop = (p: string) => `meta[property="${p}"]`

test.describe('SEO & document head', () => {
  test.beforeEach(async ({ site }) => { await site.goto('/') })

  test('[WEB-016] Document title names the product and value proposition', async ({ page }) => {
    await expect(page).toHaveTitle('PlayNCode — Learn to code in minutes, not hours')
  })

  test('[WEB-017] Title length is within 70 characters for search results', async ({ page }) => {
    expect((await page.title()).length).toBeLessThanOrEqual(70)
  })

  test('[WEB-018] Meta description is present and mentions 10 languages and 92 lessons', async ({ page }) => {
    const d = await page.locator(meta('description')).getAttribute('content')
    expect(d).toContain('10 languages')
    expect(d).toContain('92 lessons')
  })

  test('[WEB-019] Meta description length is between 50 and 200 characters', async ({ page }) => {
    const d = (await page.locator(meta('description')).getAttribute('content')) ?? ''
    expect(d.length).toBeGreaterThanOrEqual(50)
    expect(d.length).toBeLessThanOrEqual(200)
  })

  test('[WEB-020] html element declares lang="en"', async ({ page }) => {
    await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  })

  test('[WEB-021] Responsive viewport meta tag is set', async ({ page }) => {
    await expect(page.locator(meta('viewport'))).toHaveAttribute('content', /width=device-width/)
  })

  test('[WEB-022] Viewport meta does not disable user zoom', async ({ page }) => {
    const c = (await page.locator(meta('viewport')).getAttribute('content')) ?? ''
    expect(c).not.toMatch(/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/)
  })

  test('[WEB-023] theme-color matches the brand teal #008B79', async ({ page }) => {
    await expect(page.locator(meta('theme-color'))).toHaveAttribute('content', /#008B79/i)
  })

  test('[WEB-024] Charset meta declares UTF-8', async ({ page }) => {
    await expect(page.locator('meta[charset]')).toHaveAttribute('charset', /utf-8/i)
  })

  test('[WEB-025] Favicon link resolves to an existing file', async ({ page, request }) => {
    const href = await page.locator('link[rel="icon"]').getAttribute('href')
    const res = await request.get(href!)
    expect(res.status()).toBe(200)
    expect((await res.body()).length).toBeGreaterThan(0)
  })

  test('[WEB-026] Apple touch icon resolves to a PNG image', async ({ page, request }) => {
    const href = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href')
    const res = await request.get(href!)
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toContain('image/png')
  })

  test('[WEB-027] Open Graph type is website', async ({ page }) => {
    await expect(page.locator(prop('og:type'))).toHaveAttribute('content', 'website')
  })

  test('[WEB-028] Open Graph title matches the document title', async ({ page }) => {
    await expect(page.locator(prop('og:title'))).toHaveAttribute('content', await page.title())
  })

  test('[WEB-029] Open Graph description is present', async ({ page }) => {
    const c = await page.locator(prop('og:description')).getAttribute('content')
    expect(c?.length ?? 0).toBeGreaterThan(30)
  })

  test('[WEB-030] Open Graph image resolves to a 512x512 PNG', async ({ page, request }) => {
    const href = await page.locator(prop('og:image')).getAttribute('content')
    const res = await request.get(href!)
    expect(res.status()).toBe(200)
    const buf = await res.body()
    // PNG IHDR: width/height are big-endian uint32 at byte 16/20
    expect([buf.readUInt32BE(16), buf.readUInt32BE(20)]).toEqual([512, 512])
  })

  test('[WEB-031] Twitter card meta tag is set', async ({ page }) => {
    await expect(page.locator(meta('twitter:card'))).toHaveAttribute('content', 'summary')
  })

  test('[WEB-032] Every section has a heading (h2) for document outline', async ({ page }) => {
    const missing = await page.locator('main > section').evaluateAll((ss) =>
      ss.filter((s) => s.id !== 'top' && !s.querySelector('h2')).map((s) => s.id))
    expect(missing).toEqual([])
  })

  test('[WEB-033] Heading levels never skip (h1 → h2 → h3)', async ({ page }) => {
    const levels = await page.locator('h1, h2, h3, h4, h5, h6').evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])))
    const skips = levels.filter((l, i) => i > 0 && l > levels[i - 1] + 1)
    expect(skips).toEqual([])
  })

  test('[WEB-034] Bundled icons (192 and 512) are served from /public', async ({ request }) => {
    for (const p of ['/icon-192.png', '/icon-512.png']) {
      const res = await request.get(p)
      expect(res.status(), p).toBe(200)
    }
  })

  test('[WEB-035] Built HTML references hashed JS and CSS bundles', async ({ request }) => {
    const html = await (await request.get('/')).text()
    expect(html).toMatch(/<script type="module" crossorigin src="\/assets\/index-[\w-]+\.js">/)
    expect(html).toMatch(/<link rel="stylesheet" crossorigin href="\/assets\/index-[\w-]+\.css">/)
  })
})
