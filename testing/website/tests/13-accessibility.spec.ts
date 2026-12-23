import { test, expect, DESKTOP, PHONE } from '../support/fixtures'
import { expectNoSeriousA11yViolations } from '../support/axe'

test.describe('Accessibility (axe-core, WCAG 2.x A/AA)', () => {
  // axe runs several full scans per test; emulated WebKit tablets need more than the default 45 s
  test.slow()
  test('[WEB-271] Full page has no serious or critical axe violations', async ({ site, page }, testInfo) => {
    await site.goto('/')
    await expectNoSeriousA11yViolations(page, testInfo)
  })

  test('[WEB-272] Hero and Problem sections pass axe scan', async ({ site, page }, testInfo) => {
    await site.goto('/')
    await expectNoSeriousA11yViolations(page, testInfo, ['#top', '#problem'])
  })

  test('[WEB-273] How it works passes axe scan in all three step states', async ({ site, how, page }, testInfo) => {
    await site.goto('/')
    for (const i of [0, 1, 2]) {
      await how.tab(i).click()
      await expectNoSeriousA11yViolations(page, testInfo, ['#how-it-works'])
    }
  })

  test('[WEB-274] Features and Courses sections pass axe scan', async ({ site, page }, testInfo) => {
    await site.goto('/')
    await expectNoSeriousA11yViolations(page, testInfo, ['#features', '#courses'])
  })

  test('[WEB-275] Sample quiz passes axe scan before, after answering and on the result screen', async ({ site, round, page }, testInfo) => {
    await site.goto('/')
    await expectNoSeriousA11yViolations(page, testInfo, ['#try'])
    await round.options.nth(1).click()
    await expectNoSeriousA11yViolations(page, testInfo, ['#try'])
    await round.nextButton.click()
    await round.options.nth(1).click(); await round.nextButton.click()
    await round.options.nth(2).click(); await round.nextButton.click()
    await expect(round.card.getByText(/\d\/3/)).toBeVisible()
    await expectNoSeriousA11yViolations(page, testInfo, ['#try'])
  })

  test('[WEB-276] Under the hood, FAQ (expanded), Download and footer pass axe scan', async ({ site, page }, testInfo) => {
    await site.goto('/')
    await page.locator('#faq details summary').first().click()
    await expectNoSeriousA11yViolations(page, testInfo, ['#technology', '#faq', '#download', 'footer'])
  })

  test('[WEB-277] Header with the mobile menu open passes axe scan', async ({ site, page }, testInfo) => {
    await page.setViewportSize(PHONE)
    await site.goto('/')
    await site.menuButton.click()
    await expectNoSeriousA11yViolations(page, testInfo, ['header'])
  })
})

test.describe('Keyboard & assistive technology', () => {
  test('[WEB-278] Keyboard Tab order follows the visual header order on desktop', async ({ site, page, browserName }) => {
    test.skip(browserName === 'webkit', 'WebKit does not Tab to links unless the OS "full keyboard access" setting is on')
    await page.setViewportSize(DESKTOP)
    await site.goto('/')
    const order: string[] = []
    for (let i = 0; i < 7; i++) {
      await page.keyboard.press('Tab')
      order.push(await page.evaluate(() => (document.activeElement as HTMLElement).getAttribute('aria-label') ?? (document.activeElement as HTMLElement).innerText.trim()))
    }
    expect(order).toEqual(['Skip to content', 'PlayNCode home', 'How it works', 'Features', 'Courses', 'FAQ', 'Get the app'])
  })

  test('[WEB-279] Keyboard focus shows a visible 2px brand outline', async ({ site, page, browserName }) => {
    test.skip(browserName === 'webkit', 'WebKit does not Tab to links unless the OS "full keyboard access" setting is on')
    await page.setViewportSize(DESKTOP)
    await site.goto('/')
    await page.keyboard.press('Tab')
    await page.keyboard.press('Tab')
    const style = await page.evaluate(() => { const s = getComputedStyle(document.activeElement!); return [s.outlineStyle, s.outlineWidth, s.outlineColor] })
    expect(style).toEqual(['solid', '2px', 'rgb(0, 139, 121)'])
  })

  test('[WEB-280] prefers-reduced-motion disables animations and smooth scrolling', async ({ site, page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await site.goto('/')
    const r = await page.evaluate(() => {
      const card = document.querySelector('.animate-float')!
      return [getComputedStyle(document.documentElement).scrollBehavior, getComputedStyle(card).animationIterationCount, parseFloat(getComputedStyle(card).animationDuration)]
    })
    expect(r[0]).toBe('auto')
    expect(r[1]).toBe('1')
    expect(r[2] as number).toBeLessThan(0.01)
  })

  test('[WEB-281] Navigation landmarks have unique accessible names', async ({ site, page }) => {
    await site.goto('/')
    const labels = await page.locator('nav').evaluateAll((ns) => ns.map((n) => n.getAttribute('aria-label')))
    expect(labels.every(Boolean)).toBe(true)
    expect(new Set(labels).size).toBe(labels.length)
  })

  test('[WEB-282] Every button has an accessible name and a target of at least 24x24 px', async ({ site, page }) => {
    await site.goto('/')
    const bad = await page.locator('button').evaluateAll((bs) => bs
      .filter((b) => (b as HTMLElement).offsetParent !== null)
      .filter((b) => {
        const r = b.getBoundingClientRect()
        const name = (b.getAttribute('aria-label') ?? (b as HTMLElement).innerText).trim()
        return !name || r.width < 24 || r.height < 24
      }).map((b) => b.outerHTML.slice(0, 80)))
    expect(bad).toEqual([])
  })
})
