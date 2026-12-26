import AxeBuilder from '@axe-core/playwright'
import { expect, type Page, type TestInfo } from '@playwright/test'

export const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/**
 * Runs axe-core against the page (optionally limited to selectors), attaches the full JSON
 * result to the test report and fails on violations of impact "serious" or "critical".
 */
export async function expectNoSeriousA11yViolations(page: Page, testInfo: TestInfo, include?: string[], rules?: string[]) {
  // Sections below the fold stay invisible until scrolled to, and axe skips invisible content.
  // Reduced motion shows everything at once, so the whole page is really checked.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  let builder = new AxeBuilder({ page }).withTags(WCAG_TAGS)
  if (include) for (const s of include) builder = builder.include(s)
  if (rules) builder = builder.withRules(rules)
  const results = await builder.analyze()
  await testInfo.attach('axe-results.json', { body: JSON.stringify(results.violations, null, 2), contentType: 'application/json' })
  const serious = results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)
  expect(serious, 'serious/critical axe violations').toEqual([])
}
