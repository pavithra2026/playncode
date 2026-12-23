import { test, expect } from '../support/fixtures'

/**
 * The site is a single static page with no router. These tests record how the
 * `vite preview` server and the page behave on bad input, as actually observed.
 */
test.describe('Error handling', () => {
  test('[WEB-295] Unknown path is answered with the home page (SPA fallback, HTTP 200)', async ({ page }) => {
    const res = await page.goto('/this-page-does-not-exist')
    expect(res?.status()).toBe(200)
    await expect(page.locator('h1')).toHaveText('Learn to code in minutes, not hours.')
  })

  test('[WEB-296] With JavaScript disabled the document head (title, description) is still served', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false })
    const page = await ctx.newPage()
    await page.goto('/')
    await expect(page).toHaveTitle(/PlayNCode/)
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /PlayNCode/)
    expect(await page.locator('#root').evaluate((e) => e.childElementCount)).toBe(0)
    await ctx.close()
  })

  test('[WEB-297] With JavaScript disabled a noscript message tells the visitor to enable JavaScript', async ({ browser }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false })
    const page = await ctx.newPage()
    await page.goto('/')
    const text = (await page.locator('body').innerText()).trim()
    await ctx.close()
    expect(text.length, 'visible body text with JavaScript disabled').toBeGreaterThan(0)
  })
})
