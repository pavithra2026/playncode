import { test as base, expect } from '@playwright/test'
import { Courses, HowItWorks, SitePage, TryRound } from '../pages/SitePage'

type Fixtures = { site: SitePage; how: HowItWorks; courses: Courses; round: TryRound; consoleErrors: string[] }

/** Shared fixtures: page objects plus a collector of console errors / uncaught exceptions. */
export const test = base.extend<Fixtures>({
  consoleErrors: async ({ page }, use) => {
    const errors: string[] = []
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
    await use(errors)
  },
  site: async ({ page }, use) => { await use(new SitePage(page)) },
  how: async ({ page }, use) => { await use(new HowItWorks(page)) },
  courses: async ({ page }, use) => { await use(new Courses(page)) },
  round: async ({ page }, use) => { await use(new TryRound(page)) },
})
export { expect }

export const DESKTOP = { width: 1280, height: 800 }
export const PHONE = { width: 390, height: 844 }
