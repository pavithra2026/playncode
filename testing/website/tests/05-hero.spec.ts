import { test, expect } from '../support/fixtures'
import { seedTotals } from '../support/seed'

test.describe('Hero section', () => {
  test.beforeEach(async ({ site }) => { await site.goto('/') })

  test('[WEB-081] Hero badge reads "Coding practice for Android"', async ({ site }) => {
    await expect(site.section('top').getByText('Coding practice for Android')).toBeVisible()
  })

  test('[WEB-082] Hero headline highlights "not hours." in brand colour', async ({ page }) => {
    const span = page.locator('h1 span')
    await expect(span).toHaveText('not hours.')
    expect(await span.evaluate((e) => getComputedStyle(e).color)).toBe('rgb(0, 139, 121)')
  })

  test('[WEB-083] Hero intro paragraph explains lesson, quiz and real code', async ({ site }) => {
    const p = site.section('top').locator('h1 + p')
    await expect(p).toContainText('bite-sized lesson')
    await expect(p).toContainText('timed quiz')
    await expect(p).toContainText('real code that runs instantly')
  })

  test('[WEB-084] Primary CTA "Get the app" links to #download', async ({ site }) => {
    await expect(site.section('top').getByRole('link', { name: 'Get the app' })).toHaveAttribute('href', '#download')
  })

  test('[WEB-085] Secondary CTA "See how it works" links to #how-it-works', async ({ site }) => {
    await expect(site.section('top').getByRole('link', { name: 'See how it works' })).toHaveAttribute('href', '#how-it-works')
  })

  test('[WEB-086] Hero "Get the app" CTA scrolls to the download section', async ({ site, page }) => {
    await site.section('top').getByRole('link', { name: 'Get the app' }).click()
    await expect(page).toHaveURL(/#download$/)
    await expect(page.locator('#download h2')).toBeInViewport()
  })

  test('[WEB-087] Hero lists the three selling points', async ({ site }) => {
    await expect(site.section('top').locator('ul').first().locator('li')).toHaveText(['No laptop needed', 'No setup or installs', 'Feedback in seconds'])
  })

  test('[WEB-088] Hero shows the home and quiz phone screenshots with descriptive alt text', async ({ site }) => {
    const imgs = site.section('top').locator('img')
    await expect(imgs).toHaveCount(2)
    await expect(imgs.nth(0)).toHaveAttribute('alt', /home screen/i)
    await expect(imgs.nth(1)).toHaveAttribute('alt', /quiz question/i)
  })

  test('[WEB-089] Hero screenshots load eagerly (above the fold)', async ({ site }) => {
    const loading = await site.section('top').locator('img').evaluateAll((is) => is.map((i) => i.getAttribute('loading')))
    expect(loading).toEqual(['eager', 'eager'])
  })

  test('[WEB-090] Floating terminal card shows "Hello, Python!"', async ({ site }) => {
    const card = site.section('top').getByText('Terminal output').locator('..')
    await expect(card).toContainText('Hello, Python!')
  })

  test('[WEB-091] Stats strip shows 10 languages / 92 lessons / 276 quiz questions / 77 coding exercises', async ({ site }) => {
    const dl = site.section('top').locator('dl')
    const pairs = await dl.locator('> div').evaluateAll((ds) => ds.map((d) => `${d.querySelector('dd')?.textContent} ${d.querySelector('dt')?.textContent}`))
    expect(pairs).toEqual(['10 languages', '92 lessons', '276 quiz questions', '77 coding exercises'])
  })

  test('[WEB-092] Stats match the totals computed from backend/seed', async ({ site }) => {
    const t = seedTotals()
    const values = await site.section('top').locator('dl dd').allTextContents()
    expect(values.map(Number)).toEqual([t.languages, t.lessons, t.quiz, t.coding])
  })

  test('[WEB-093] Stats use a description list where each dd has a matching dt', async ({ site }) => {
    const ok = await site.section('top').locator('dl > div').evaluateAll((ds) => ds.every((d) => d.querySelectorAll('dt').length === 1 && d.querySelectorAll('dd').length === 1))
    expect(ok).toBe(true)
  })

  test('[WEB-094] Decorative hero glow layers are hidden from assistive technology', async ({ site }) => {
    const hidden = await site.section('top').locator('> div.absolute').evaluateAll((ds) => ds.map((d) => d.getAttribute('aria-hidden')))
    expect(hidden.length).toBeGreaterThan(0)
    expect(hidden.every((h) => h === 'true')).toBe(true)
  })

  test('[WEB-095] Hero CTA buttons are at least 44px tall', async ({ site }) => {
    const hs = await site.section('top').locator('a.h-12').evaluateAll((as) => as.map((a) => a.getBoundingClientRect().height))
    expect(hs).toHaveLength(2)
    expect(Math.min(...hs)).toBeGreaterThanOrEqual(44)
  })
})
