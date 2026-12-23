import { test, expect } from '../support/fixtures'

const REPO_URL = 'https://github.com/pavithra2026/playncode'

test.describe('Under the hood', () => {
  test.beforeEach(async ({ site }) => { await site.goto('/') })

  test('[WEB-221] Under the hood shows four architecture nodes in order', async ({ site }) => {
    await expect(site.section('technology').locator('ol > li h3')).toHaveText(['Android app', 'REST API', 'Code runner', 'AI assistant'])
  })

  test('[WEB-222] Under the hood shows three facts (69 API checks, bcrypt, 100% parameterised SQL)', async ({ site }) => {
    const facts = await site.section('technology').locator('dl > div').evaluateAll((ds) => ds.map((d) => `${d.querySelector('dd')?.textContent} ${d.querySelector('dt')?.textContent}`))
    expect(facts).toEqual(['69 automated API checks', 'bcrypt password hashing', '100% parameterised SQL'])
  })

  test('[WEB-223] Android node states minimum Android 7.0', async ({ site }) => {
    await expect(site.section('technology').locator('ol > li').first()).toContainText('Android 7.0')
  })
})

test.describe('FAQ', () => {
  test.beforeEach(async ({ site }) => { await site.goto('/') })

  const QUESTIONS = [
    'Who is PlayNCode for?', 'Do I need a laptop or any software?', 'Which languages can I learn?',
    'What is in a single round?', 'Is my code really executed?', 'Does it work offline?', 'Which phones are supported?',
  ]

  test('[WEB-224] FAQ lists the seven questions in order', async ({ site }) => {
    await expect(site.section('faq').locator('details summary h3')).toHaveText(QUESTIONS)
  })

  test('[WEB-225] All FAQ items are collapsed on load', async ({ site }) => {
    const open = await site.section('faq').locator('details').evaluateAll((ds) => ds.filter((d) => (d as HTMLDetailsElement).open).length)
    expect(open).toBe(0)
    await expect(site.section('faq').locator('details p').first()).toBeHidden()
  })

  test('[WEB-226] Clicking a FAQ question expands its answer', async ({ site }) => {
    const item = site.section('faq').locator('details').nth(0)
    await item.locator('summary').click()
    await expect(item).toHaveAttribute('open', '')
    await expect(item.locator('p')).toBeVisible()
    await expect(item.locator('p')).toContainText('Complete beginners')
  })

  test('[WEB-227] Clicking an expanded FAQ question collapses it again', async ({ site }) => {
    const item = site.section('faq').locator('details').nth(1)
    await item.locator('summary').click()
    await expect(item.locator('p')).toBeVisible()
    await item.locator('summary').click()
    await expect(item.locator('p')).toBeHidden()
  })

  test('[WEB-228] Several FAQ items can be open at the same time', async ({ site }) => {
    const items = site.section('faq').locator('details')
    await items.nth(2).locator('summary').click()
    await items.nth(5).locator('summary').click()
    await expect(items.nth(2).locator('p')).toBeVisible()
    await expect(items.nth(5).locator('p')).toBeVisible()
  })

  test('[WEB-229] FAQ items toggle with Enter and Space from the keyboard', async ({ site, page }) => {
    const item = site.section('faq').locator('details').nth(3)
    await item.locator('summary').focus()
    await page.keyboard.press('Enter')
    await expect(item.locator('p')).toBeVisible()
    await page.keyboard.press('Space')
    await expect(item.locator('p')).toBeHidden()
  })

  test('[WEB-230] Plus icon rotates 45 degrees when a FAQ item is open', async ({ site }) => {
    const item = site.section('faq').locator('details').nth(4)
    await item.locator('summary').click()
    const icon = item.locator('summary > span')
    await expect.poll(() => icon.evaluate((e) => getComputedStyle(e).rotate)).toBe('45deg')
  })

  test('[WEB-231] Languages FAQ answer matches the course list (10 languages, 92 lessons)', async ({ site }) => {
    const item = site.section('faq').locator('details').nth(2)
    await item.locator('summary').click()
    await expect(item.locator('p')).toHaveText(/Python, Java, C, C\+\+, JavaScript, Kotlin, PHP, SQL, HTML and CSS — 92 lessons in total/)
  })

  test('[WEB-232] Offline FAQ answer states an internet connection is needed', async ({ site }) => {
    const item = site.section('faq').locator('details').nth(5)
    await item.locator('summary').click()
    await expect(item.locator('p')).toContainText('An internet connection is needed')
  })

  test('[WEB-233] Supported phones answer matches the Download section (Android 7.0+)', async ({ site }) => {
    const item = site.section('faq').locator('details').nth(6)
    await item.locator('summary').click()
    await expect(item.locator('p')).toContainText('Android 7.0 or newer')
    await expect(site.section('download')).toContainText('Android 7.0+')
  })
})

test.describe('Download call-to-action', () => {
  test.beforeEach(async ({ site }) => { await site.goto('/') })

  test('[WEB-234] Download section heading reads "Start your first round today."', async ({ site }) => {
    await expect(site.section('download').locator('h2')).toHaveText('Start your first round today.')
  })

  test('[WEB-235] "Get it for Android" points at the configured download URL', async ({ site }) => {
    await expect(site.section('download').getByRole('link', { name: /Get it for Android/ })).toHaveAttribute('href', REPO_URL)
  })

  test('[WEB-236] "Get it for Android" opens in a new tab with rel="noopener noreferrer"', async ({ site }) => {
    const a = site.section('download').getByRole('link', { name: /Get it for Android/ })
    await expect(a).toHaveAttribute('target', '_blank')
    await expect(a).toHaveAttribute('rel', 'noopener noreferrer')
  })

  test('[WEB-237] Clicking "Get it for Android" opens a new page without window.opener', async ({ site, context }) => {
    // Block the real network call: only the browser-side behaviour is under test.
    await context.route('https://github.com/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>stub</title>' }))
    const [popup] = await Promise.all([
      context.waitForEvent('page'),
      site.section('download').getByRole('link', { name: /Get it for Android/ }).click(),
    ])
    await popup.waitForLoadState()
    expect(popup.url()).toContain('github.com/pavithra2026/playncode')
    expect(await popup.evaluate(() => window.opener)).toBeNull()
    await expect(site.page).toHaveURL(/localhost|127\.0\.0\.1|\//)
  })

  test('[WEB-238] Download section repeats "Ten languages, 92 lessons and real code"', async ({ site }) => {
    await expect(site.section('download')).toContainText('Ten languages, 92 lessons and real code')
  })
})

test.describe('Footer', () => {
  test.beforeEach(async ({ site }) => { await site.goto('/') })

  test('[WEB-239] Footer shows the logo and tagline', async ({ site }) => {
    await expect(site.footer.getByText('PlayNCode', { exact: false }).first()).toBeVisible()
    await expect(site.footer).toContainText('learn to program a few minutes at a time')
  })

  test('[WEB-240] Footer copyright shows the current year', async ({ site }) => {
    const year = await site.page.evaluate(() => new Date().getFullYear())
    await expect(site.footer.getByText(/^© \d{4} PlayNCode\. All rights reserved\.$/)).toHaveText(`© ${year} PlayNCode. All rights reserved.`)
  })

  test('[WEB-241] Footer "Source code" link opens the GitHub repository in a new tab safely', async ({ site }) => {
    const a = site.footer.getByRole('link', { name: 'Source code' })
    await expect(a).toHaveAttribute('href', REPO_URL)
    await expect(a).toHaveAttribute('target', '_blank')
    await expect(a).toHaveAttribute('rel', /noopener/)
  })

  test('[WEB-242] Footer group headings are Product and Resources', async ({ site }) => {
    await expect(site.footer.locator('h2')).toHaveText(['Product', 'Resources'])
  })

  test('[WEB-243] Footer shows "Made for curious learners."', async ({ site }) => {
    await expect(site.footer.getByText('Made for curious learners.')).toBeVisible()
  })

  test('[WEB-244] Footer links have a hover colour change', async ({site, isMobile }) => {
    test.skip(!!isMobile, "Tailwind hover styles apply only on devices with (hover: hover); touch emulation has none")
    const link = site.footer.getByRole('link', { name: 'FAQ' })
    await link.scrollIntoViewIfNeeded()
    const before = await link.evaluate((e) => getComputedStyle(e).color)
    await link.hover()
    await expect.poll(() => link.evaluate((e) => getComputedStyle(e).color)).not.toBe(before)
  })

  test('[WEB-245] All external links on the page use target=_blank with rel noopener', async ({ page }) => {
    const bad = await page.locator('a[href^="http"]').evaluateAll((as) => as
      .filter((a) => a.getAttribute('target') !== '_blank' || !/noopener/.test(a.getAttribute('rel') ?? ''))
      .map((a) => a.outerHTML))
    expect(bad).toEqual([])
  })
})
