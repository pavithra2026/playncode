import { test, expect } from '../support/fixtures'

test.describe('How it works – step tabs', () => {
  test.beforeEach(async ({ site, how }) => {
    await site.goto('/')
    await how.root.scrollIntoViewIfNeeded()
  })

  test('[WEB-116] How it works heading reads "One round. Three steps. A few minutes."', async ({ how }) => {
    await expect(how.root.locator('h2')).toHaveText('One round. Three steps. A few minutes.')
  })

  test('[WEB-117] Tablist is vertical with three tabs Learn, Check, Code', async ({ how }) => {
    await expect(how.tablist).toHaveAttribute('aria-orientation', 'vertical')
    await expect(how.tabs).toHaveCount(3)
    await expect(how.tabs.locator('span.uppercase')).toHaveText(['Step 1 · Learn', 'Step 2 · Check', 'Step 3 · Code'])
  })

  test('[WEB-118] Step 1 (Learn) is selected by default', async ({ how }) => {
    await expect(how.tab(0)).toHaveAttribute('aria-selected', 'true')
    await expect(how.tab(1)).toHaveAttribute('aria-selected', 'false')
    await expect(how.tab(2)).toHaveAttribute('aria-selected', 'false')
  })

  test('[WEB-119] Default panel shows the lesson screenshot', async ({ how }) => {
    await expect(how.panelImages()).toHaveCount(1)
    await expect(how.panelImages().first()).toHaveAttribute('alt', /Lesson screen/)
  })

  test('[WEB-120] Clicking Check selects step 2 and shows the quiz screenshot', async ({ how }) => {
    await how.tab(1).click()
    await expect(how.tab(1)).toHaveAttribute('aria-selected', 'true')
    await expect(how.panelImages()).toHaveCount(1)
    await expect(how.panelImages().first()).toHaveAttribute('alt', /Quiz screen/)
  })

  test('[WEB-121] Clicking Code selects step 3 and shows two phones (coding + success)', async ({ how }) => {
    await how.tab(2).click()
    await expect(how.tab(2)).toHaveAttribute('aria-selected', 'true')
    await expect(how.panelImages()).toHaveCount(2)
    await expect(how.panelImages().nth(0)).toHaveAttribute('alt', /Coding practice screen/)
    await expect(how.panelImages().nth(1)).toHaveAttribute('alt', /Success screen/)
  })

  test('[WEB-122] Clicking Learn after another step restores the lesson screenshot', async ({ how }) => {
    await how.tab(2).click()
    await how.tab(0).click()
    await expect(how.panelImages()).toHaveCount(1)
    await expect(how.panelImages().first()).toHaveAttribute('alt', /Lesson screen/)
  })

  test('[WEB-123] Only the selected step shows its description text', async ({ how }) => {
    const visible = await how.tabs.evaluateAll((ts) => ts.map((t) => {
      const body = t.querySelectorAll('span > span')[2] as HTMLElement
      return getComputedStyle(body).maxHeight !== '0px'
    }))
    expect(visible).toEqual([true, false, false])
  })

  test('[WEB-124] Step titles are "Read one focused idea", "Answer three timed questions", "Fix a real program"', async ({ how }) => {
    await expect(how.tabs.locator('span.font-display')).toHaveText(['Read one focused idea', 'Answer three timed questions', 'Fix a real program'])
  })

  test('[WEB-125] Panel aria-labelledby follows the selected tab', async ({ how }) => {
    await expect(how.panel).toHaveAttribute('aria-labelledby', 'step-tab-0')
    await how.tab(1).click()
    await expect(how.panel).toHaveAttribute('aria-labelledby', 'step-tab-1')
  })

  test('[WEB-126] Every tab has aria-controls="step-panel"', async ({ how }) => {
    const c = await how.tabs.evaluateAll((ts) => ts.map((t) => t.getAttribute('aria-controls')))
    expect(c).toEqual(['step-panel', 'step-panel', 'step-panel'])
  })

  test('[WEB-127] Roving tabindex: only the selected tab is in the tab order', async ({ how }) => {
    await how.tab(1).click()
    const ti = await how.tabs.evaluateAll((ts) => ts.map((t) => t.getAttribute('tabindex')))
    expect(ti).toEqual(['-1', '0', '-1'])
  })

  test('[WEB-128] ArrowDown on the selected tab activates the next step', async ({ how, page }) => {
    await how.tab(0).focus()
    await page.keyboard.press('ArrowDown')
    await expect(how.tab(1)).toHaveAttribute('aria-selected', 'true')
  })

  test('[WEB-129] ArrowUp on the first step wraps to the last step', async ({ how, page }) => {
    await how.tab(0).focus()
    await page.keyboard.press('ArrowUp')
    await expect(how.tab(2)).toHaveAttribute('aria-selected', 'true')
  })

  test('[WEB-130] ArrowRight and ArrowLeft behave like ArrowDown and ArrowUp', async ({ how, page }) => {
    await how.tab(0).focus()
    await page.keyboard.press('ArrowRight')
    await expect(how.tab(1)).toHaveAttribute('aria-selected', 'true')
    await how.tab(1).focus()
    await page.keyboard.press('ArrowLeft')
    await expect(how.tab(0)).toHaveAttribute('aria-selected', 'true')
  })

  test('[WEB-131] Arrow key moves keyboard focus to the newly selected tab', async ({ how, page }) => {
    await how.tab(0).focus()
    await page.keyboard.press('ArrowDown')
    await expect(how.tab(1)).toHaveAttribute('aria-selected', 'true')
    await expect(how.tab(1)).toBeFocused()
  })

  test('[WEB-132] Pressing ArrowDown twice from step 1 reaches step 3', async ({ how, page }) => {
    await how.tab(0).focus()
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')
    await expect(how.tab(2)).toHaveAttribute('aria-selected', 'true')
  })

  test('[WEB-133] Arrow keys do not scroll the page while a step tab is focused', async ({ how, page }) => {
    await how.tab(0).focus()
    const y = await page.evaluate(() => window.scrollY)
    await page.keyboard.press('ArrowDown')
    await expect(how.tab(1)).toHaveAttribute('aria-selected', 'true')
    expect(Math.abs((await page.evaluate(() => window.scrollY)) - y)).toBeLessThan(5)
  })

  test('[WEB-134] Panel screenshots are lazy-loaded with intrinsic size 600x1227', async ({ how }) => {
    const attrs = await how.panelImages().evaluateAll((is) => is.map((i) => [i.getAttribute('loading'), i.getAttribute('width'), i.getAttribute('height')]))
    expect(attrs).toEqual([['lazy', '600', '1227']])
  })

  test('[WEB-135] Tabs are native buttons, activatable with Enter and Space', async ({ how, page }) => {
    await how.tab(2).focus()
    await page.keyboard.press('Enter')
    await expect(how.tab(2)).toHaveAttribute('aria-selected', 'true')
    await how.tab(1).focus()
    await page.keyboard.press('Space')
    await expect(how.tab(1)).toHaveAttribute('aria-selected', 'true')
  })
})
