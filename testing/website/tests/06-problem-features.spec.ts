import { test, expect } from '../support/fixtures'

test.describe('Problem section', () => {
  test.beforeEach(async ({ site }) => { await site.goto('/') })

  test('[WEB-096] Problem section shows eyebrow and heading', async ({ site }) => {
    const s = site.section('problem')
    await expect(s.getByText('The problem', { exact: true })).toBeVisible()
    await expect(s.locator('h2')).toHaveText('Most people stop learning to code before it clicks.')
  })

  test('[WEB-097] Problem section shows exactly three problem cards', async ({ site }) => {
    await expect(site.section('problem').locator('article')).toHaveCount(3)
  })

  test('[WEB-098] Problem card titles are passive content, setup and feedback', async ({ site }) => {
    await expect(site.section('problem').locator('article h3')).toHaveText(['Hours of passive content', 'Setup before the first line', 'No feedback loop'])
  })

  test('[WEB-099] Every problem card has a non-empty explanation', async ({ site }) => {
    const lens = await site.section('problem').locator('article p').evaluateAll((ps) => ps.map((p) => p.textContent!.trim().length))
    expect(lens).toHaveLength(3)
    expect(Math.min(...lens)).toBeGreaterThan(60)
  })

  test('[WEB-100] Problem section closes with "PlayNCode removes all three."', async ({ site }) => {
    await expect(site.section('problem').getByText('PlayNCode removes all three.')).toBeVisible()
  })
})

test.describe('Features section', () => {
  test.beforeEach(async ({ site }) => { await site.goto('/') })

  test('[WEB-101] Features section shows eyebrow and heading', async ({ site }) => {
    await expect(site.section('features').locator('h2')).toHaveText("Everything a beginner needs. Nothing they don't.")
  })

  test('[WEB-102] Feature grid shows the seven expected feature titles', async ({ site }) => {
    await expect(site.section('features').locator('article h3')).toHaveText([
      'Real code, real compiler — no setup.', 'Instant feedback', 'Daily streaks', 'A clear learning path',
      'AI coding assistant', 'Bookmarks', 'Your own account',
    ])
  })

  test('[WEB-103] Runnable-languages list shows the 8 runnable languages', async ({ site }) => {
    await expect(site.section('features').getByRole('list', { name: 'Languages you can run' }).locator('li'))
      .toHaveText(['Python', 'Java', 'C', 'C++', 'JavaScript', 'Kotlin', 'PHP', 'SQL'])
  })

  test('[WEB-104] Runnable-languages list excludes HTML and CSS (no code runner)', async ({ site }) => {
    const items = await site.section('features').getByRole('list', { name: 'Languages you can run' }).locator('li').allTextContents()
    expect(items).not.toContain('HTML')
    expect(items).not.toContain('CSS')
  })

  test('[WEB-105] Account features list shows Sign up, Log in, Reset password, Profile', async ({ site }) => {
    await expect(site.section('features').getByRole('list', { name: 'Account features' }).locator('li'))
      .toHaveText(['Sign up', 'Log in', 'Reset password', 'Profile'])
  })

  test('[WEB-106] Account card states passwords are stored hashed', async ({ site }) => {
    await expect(site.section('features').getByText('Passwords are stored hashed, never in plain text.')).toBeVisible()
  })

  test('[WEB-107] Feature screenshots (coding, learning path) have alt text', async ({ site }) => {
    const alts = await site.section('features').locator('img').evaluateAll((is) => is.map((i) => i.getAttribute('alt') ?? ''))
    expect(alts).toHaveLength(2)
    expect(alts[0]).toMatch(/Coding Practice screen/)
    expect(alts[1]).toMatch(/Learning Path screen/)
  })

  test('[WEB-108] Feature screenshots are lazy-loaded', async ({ site }) => {
    const l = await site.section('features').locator('img').evaluateAll((is) => is.map((i) => i.getAttribute('loading')))
    expect(l).toEqual(['lazy', 'lazy'])
  })

  test('[WEB-109] Hero feature card uses dark brand background with white heading', async ({ site }) => {
    const card = site.section('features').locator('article').first()
    expect(await card.evaluate((e) => getComputedStyle(e).backgroundColor)).toBe('rgb(3, 42, 38)')
    expect(await card.locator('h3').evaluate((e) => getComputedStyle(e).color)).toBe('rgb(255, 255, 255)')
  })

  test('[WEB-110] Every feature card has an icon marked aria-hidden', async ({ site }) => {
    const ok = await site.section('features').locator('article').evaluateAll((as) => as.every((a) => {
      const svg = a.querySelector('svg')
      return !!svg && svg.getAttribute('aria-hidden') === 'true'
    }))
    expect(ok).toBe(true)
  })

  test('[WEB-111] Feature card descriptions are non-empty', async ({ site }) => {
    const ps = await site.section('features').locator('article').evaluateAll((as) => as.map((a) => a.querySelector('p')?.textContent?.trim().length ?? 0))
    expect(Math.min(...ps)).toBeGreaterThan(30)
  })

  test('[WEB-112] Bento grid uses three columns on large screens', async ({ site, page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    const cols = await site.section('features').locator('div.grid').first().evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(' ').length)
    expect(cols).toBe(3)
  })

  test('[WEB-113] Bento grid collapses to a single column on phones', async ({ site, page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    const cols = await site.section('features').locator('div.grid').first().evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(' ').length)
    expect(cols).toBe(1)
  })

  test('[WEB-114] Feature texts do not promise offline mode (consistent with FAQ)', async ({ site }) => {
    await expect(site.section('features')).not.toContainText(/offline/i)
  })

  test('[WEB-115] Features section uses the alternating paper background', async ({ site }) => {
    expect(await site.section('features').evaluate((e) => getComputedStyle(e).backgroundColor)).toBe('rgb(247, 250, 249)')
  })
})
