import { test, expect, DESKTOP } from '../support/fixtures'
import type { SitePage } from '../pages/SitePage'

test.use({ viewport: DESKTOP })

async function expectSectionAtTop(site: SitePage, id: string) {
  // Smooth scrolling takes up to ~1 s; poll until the section settles below the fixed header.
  // scroll-padding-top is 5rem (80px) so the 64px header never covers the section.
  await expect.poll(() => site.viewportTop(`#${id}`), { timeout: 5000 }).toBeGreaterThanOrEqual(-2)
  await expect.poll(() => site.viewportTop(`#${id}`), { timeout: 5000 }).toBeLessThanOrEqual(120)
}

test.describe('Header navigation (desktop)', () => {
  test.beforeEach(async ({ site }) => { await site.goto('/') })

  test('[WEB-036] Main navigation shows the four section links in order', async ({ site }) => {
    await expect(site.mainNav.getByRole('link')).toHaveText(['How it works', 'Features', 'Courses', 'FAQ'])
  })

  test('[WEB-037] Every navigation link points at an element that exists on the page', async ({ page }) => {
    const hrefs = await page.locator('a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute('href')!))
    const missing = await page.evaluate((hs) => hs.filter((h) => h.length > 1 && !document.getElementById(h.slice(1))), hrefs)
    expect(missing).toEqual([])
  })

  for (const [id, label] of [['how-it-works', 'How it works'], ['features', 'Features'], ['courses', 'Courses'], ['faq', 'FAQ']] as const) {
    const titles: Record<string, string> = {
      'how-it-works': '[WEB-038] Clicking "How it works" scrolls to the How it works section',
      features: '[WEB-039] Clicking "Features" scrolls to the Features section',
      courses: '[WEB-040] Clicking "Courses" scrolls to the Courses section',
      faq: '[WEB-041] Clicking "FAQ" scrolls to the FAQ section',
    }
    test(titles[id], async ({ site, page }) => {
      await site.mainNav.getByRole('link', { name: label }).click()
      await expect(page).toHaveURL(new RegExp(`#${id}$`))
      await expectSectionAtTop(site, id)
    })
  }

  test('[WEB-042] Header "Get the app" button scrolls to the Download section', async ({ site, page }) => {
    await site.header.getByRole('link', { name: 'Get the app' }).click()
    await expect(page).toHaveURL(/#download$/)
    await expect(page.locator('#download h2')).toBeInViewport()
  })

  test('[WEB-043] Logo link returns to the top of the page', async ({ site, page }) => {
    await page.evaluate(() => window.scrollTo(0, 3000))
    await page.getByRole('link', { name: 'PlayNCode home' }).click()
    await expect(page).toHaveURL(/#top$/)
    await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 5000 }).toBeLessThan(10)
  })

  test('[WEB-044] Header stays fixed at the top while scrolling', async ({ site, page }) => {
    await page.evaluate(() => window.scrollTo(0, 2500))
    await site.waitForScrollToSettle()
    const box = await site.header.boundingBox()
    expect(box?.y).toBe(0)
    await expect(site.header).toBeInViewport()
  })

  test('[WEB-045] Header is transparent at the top of the page', async ({ site }) => {
    await expect(site.header).toHaveClass(/border-transparent/)
    await expect(site.header).not.toHaveClass(/backdrop-blur-xl/)
  })

  test('[WEB-046] Header gains a frosted background after scrolling past 8px', async ({ site, page }) => {
    await page.evaluate(() => window.scrollTo(0, 50))
    await expect(site.header).toHaveClass(/backdrop-blur-xl/)
    await expect(site.header).toHaveClass(/bg-white\/85/)
  })

  test('[WEB-047] Header returns to transparent when scrolled back to the top', async ({ site, page }) => {
    await page.evaluate(() => window.scrollTo(0, 400))
    await expect(site.header).toHaveClass(/backdrop-blur-xl/)
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(site.header).toHaveClass(/border-transparent/)
  })

  test('[WEB-048] Header is 64px tall on desktop', async ({ site }) => {
    const h = await site.header.locator('> div').first().evaluate((el) => el.getBoundingClientRect().height)
    expect(h).toBe(64)
  })

  test('[WEB-049] Hamburger menu button is hidden on desktop widths', async ({ site }) => {
    await expect(site.menuButton).toBeHidden()
    await expect(site.mainNav).toBeVisible()
  })

  test('[WEB-050] Header stays above page content (z-index) while scrolling over phones', async ({ site, page }) => {
    await page.evaluate(() => window.scrollTo(0, 200))
    const topEl = await page.evaluate(() => {
      const el = document.elementFromPoint(window.innerWidth / 2, 30)
      return !!el?.closest('header')
    })
    expect(topEl).toBe(true)
  })

  test('[WEB-051] Anchor navigation does not hide section headings behind the fixed header', async ({ site, page }) => {
    await site.mainNav.getByRole('link', { name: 'Features' }).click()
    await expectSectionAtTop(site, 'features')
    const headerBottom = (await site.header.boundingBox())!.height
    const eyebrowTop = await page.locator('#features p').first().evaluate((e) => e.getBoundingClientRect().top)
    expect(eyebrowTop).toBeGreaterThan(headerBottom)
  })

  test('[WEB-052] Navigation links have visible hover colour change', async ({site, isMobile }) => {
    test.skip(!!isMobile, "Tailwind hover styles apply only on devices with (hover: hover); touch emulation has none")
    const link = site.mainNav.getByRole('link', { name: 'Features' })
    const before = await link.evaluate((e) => getComputedStyle(e).color)
    await link.hover()
    await expect.poll(() => link.evaluate((e) => getComputedStyle(e).color)).not.toBe(before)
  })
})

test.describe('Skip link', () => {
  test.beforeEach(async ({ site }) => { await site.goto('/') })

  test('[WEB-053] Skip link is the first focusable element', async ({ page, browserName }) => {
    test.skip(browserName === 'webkit', 'WebKit only tabs to links when "Tab highlights each item" is on (Safari default)')
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused()
  })

  test('[WEB-054] Skip link is visually hidden until focused', async ({ site }) => {
    // Tailwind sr-only: absolutely positioned and clipped away (clip / clip-path inset(50%))
    const s = await site.skipLink.evaluate((e) => { const c = getComputedStyle(e); return { pos: c.position, clip: c.clip, clipPath: c.clipPath, overflow: c.overflow } })
    expect(s.pos).toBe('absolute')
    expect(s.overflow).toBe('hidden')
    expect(s.clipPath === 'inset(50%)' || /rect\(0px,? 0px,? 0px,? 0px\)/.test(s.clip)).toBe(true)
  })

  test('[WEB-055] Skip link becomes visible when it receives focus', async ({ site }) => {
    await site.skipLink.focus()
    const box = await site.skipLink.boundingBox()
    expect(box!.width).toBeGreaterThan(50)
    await expect(site.skipLink).toBeInViewport()
  })

  test('[WEB-056] Activating the skip link moves to #main', async ({ site, page }) => {
    await site.skipLink.focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main$/)
  })
})

test.describe('Footer navigation', () => {
  test.beforeEach(async ({ site }) => { await site.goto('/') })

  test('[WEB-057] Footer Product group lists How it works, Features, Courses, Try a round', async ({ page }) => {
    await expect(page.getByRole('navigation', { name: 'Product' }).getByRole('link')).toHaveText(['How it works', 'Features', 'Courses', 'Try a round'])
  })

  test('[WEB-058] Footer Resources group lists FAQ, Technology, Source code', async ({ page }) => {
    await expect(page.getByRole('navigation', { name: 'Resources' }).getByRole('link')).toHaveText(['FAQ', 'Technology', 'Source code'])
  })

  test('[WEB-059] Footer "Try a round" link scrolls to the sample quiz', async ({ site, page }) => {
    await page.getByRole('navigation', { name: 'Product' }).getByRole('link', { name: 'Try a round' }).click()
    await expect(page).toHaveURL(/#try$/)
    await expectSectionAtTop(site, 'try')
  })

  test('[WEB-060] Footer "Technology" link scrolls to Under the hood', async ({ site, page }) => {
    await page.getByRole('navigation', { name: 'Resources' }).getByRole('link', { name: 'Technology' }).click()
    await expect(page).toHaveURL(/#technology$/)
    await expectSectionAtTop(site, 'technology')
  })

  test('[WEB-061] Footer internal links do not open new tabs', async ({ page }) => {
    const targets = await page.locator('footer a[href^="#"]').evaluateAll((as) => as.map((a) => a.getAttribute('target')))
    expect(targets.every((t) => t === null)).toBe(true)
  })
})

test.describe('Scroll behaviour', () => {
  test('[WEB-062] Smooth scrolling is enabled for anchor navigation', async ({ site, page }) => {
    await site.goto('/')
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('smooth')
  })

  test('[WEB-063] scroll-padding-top offsets anchors by the header height', async ({ site, page }) => {
    await site.goto('/')
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollPaddingTop)).toBe('80px')
  })

  test('[WEB-064] Hero "See how it works" button scrolls to How it works', async ({ site, page }) => {
    await site.goto('/')
    await page.getByRole('link', { name: 'See how it works' }).click()
    await expect(page).toHaveURL(/#how-it-works$/)
    await expectSectionAtTop(site, 'how-it-works')
  })

  test('[WEB-065] Browser back restores the previous anchor after two nav clicks', async ({ site, page }) => {
    await site.goto('/')
    await site.mainNav.getByRole('link', { name: 'Features' }).click()
    await expect(page).toHaveURL(/#features$/)
    await site.mainNav.getByRole('link', { name: 'FAQ' }).click()
    await expect(page).toHaveURL(/#faq$/)
    await page.goBack()
    await expect(page).toHaveURL(/#features$/)
  })
})
