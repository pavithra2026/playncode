import { expect, type Locator, type Page } from '@playwright/test'

/** Page object for the single-page PlayNCode website. */
export class SitePage {
  readonly page: Page
  readonly header: Locator
  readonly main: Locator
  readonly footer: Locator
  readonly skipLink: Locator
  readonly mainNav: Locator
  readonly menuButton: Locator
  readonly mobileMenu: Locator

  constructor(page: Page) {
    this.page = page
    this.header = page.locator('header')
    this.main = page.locator('main#main')
    this.footer = page.locator('footer')
    this.skipLink = page.getByRole('link', { name: 'Skip to content' })
    this.mainNav = page.getByRole('navigation', { name: 'Main' })
    this.menuButton = page.locator('button[aria-controls="mobile-menu"]')
    this.mobileMenu = page.locator('#mobile-menu')
  }

  async goto(path = '/') {
    const response = await this.page.goto(path)
    await expect(this.page.locator('#root h1')).toBeVisible()
    // Web fonts change text metrics; wait for them so anchor targets do not move mid-scroll.
    await this.page.evaluate(() => document.fonts.ready.then(() => undefined))
    return response
  }

  section(id: string) {
    return this.page.locator(`section#${id}`)
  }

  /** Scrolls a section into view and waits for lazy images inside it. */
  async reveal(id: string) {
    const s = this.section(id)
    await s.scrollIntoViewIfNeeded()
    return s
  }

  /** Top of an element relative to the viewport (used to check anchor scrolling). */
  async viewportTop(selector: string) {
    return this.page.locator(selector).evaluate((el) => el.getBoundingClientRect().top)
  }

  async waitForScrollToSettle() {
    await this.page.waitForFunction(() => new Promise<boolean>((resolve) => {
      const y = window.scrollY
      setTimeout(() => resolve(Math.abs(window.scrollY - y) < 1), 150)
    }))
  }

  async horizontalOverflow() {
    return this.page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  }
}

/** How-it-works vertical tabs. */
export class HowItWorks {
  readonly root: Locator
  readonly tablist: Locator
  readonly tabs: Locator
  readonly panel: Locator
  constructor(page: Page) {
    this.root = page.locator('section#how-it-works')
    this.tablist = this.root.getByRole('tablist', { name: 'Steps of a round' })
    this.tabs = this.tablist.getByRole('tab')
    this.panel = page.locator('#step-panel')
  }
  tab(i: number) { return this.tabs.nth(i) }
  panelImages() { return this.panel.locator('img') }
}

/** Courses language tabs and panel. */
export class Courses {
  readonly root: Locator
  readonly tablist: Locator
  readonly tabs: Locator
  readonly panel: Locator
  constructor(page: Page) {
    this.root = page.locator('section#courses')
    this.tablist = this.root.getByRole('tablist', { name: 'Languages' })
    this.tabs = this.tablist.getByRole('tab')
    this.panel = page.locator('#course-panel')
  }
  tab(id: string) { return this.root.locator(`#course-tab-${id}`) }
  async select(id: string) {
    await this.tab(id).click()
    await expect(this.tab(id)).toHaveAttribute('aria-selected', 'true')
  }
  heading() { return this.panel.locator('h3').first() }
  lessonItems() { return this.panel.locator('ol > li') }
  async lessonTitles() {
    return this.lessonItems().evaluateAll((lis) => lis.map((li) => li.querySelectorAll('span.min-w-0 > span')[0]?.textContent?.trim() ?? ''))
  }
  async lessonDescriptions() {
    return this.lessonItems().evaluateAll((lis) => lis.map((li) => li.querySelectorAll('span.min-w-0 > span')[1]?.textContent?.trim() ?? ''))
  }
  badge(text: string | RegExp) { return this.panel.locator('span.rounded-full', { hasText: text }) }
}

/** "Take a quick round" sample quiz. */
export class TryRound {
  readonly root: Locator
  readonly card: Locator
  readonly options: Locator
  readonly feedback: Locator
  readonly nextButton: Locator
  constructor(page: Page) {
    this.root = page.locator('section#try')
    this.card = this.root.locator('[aria-live="polite"]')
    this.options = this.root.getByRole('group', { name: 'Answer options' }).getByRole('button')
    this.feedback = this.card.locator('p.text-sm.font-medium').last()
    this.nextButton = this.card.getByRole('button', { name: /Next|See result/ })
  }
  question() { return this.card.locator('h3') }
  progressText() { return this.card.getByText(/Question \d of \d/) }
  option(label: string) { return this.options.filter({ hasText: label }).first() }
  async answer(label: string) { await this.option(label).click() }
}
