import { test, expect } from '../support/fixtures'
import type { Page } from '@playwright/test'

const WIDTHS: [string, number, number][] = [
  ['[WEB-256] No horizontal overflow at 320px (small phone, WCAG reflow)', 320, 640],
  ['[WEB-257] No horizontal overflow at 360px (common Android phone)', 360, 760],
  ['[WEB-258] No horizontal overflow at 375px (iPhone SE/mini)', 375, 667],
  ['[WEB-259] No horizontal overflow at 414px (large phone)', 414, 896],
  ['[WEB-260] No horizontal overflow at 768px (tablet portrait breakpoint)', 768, 1024],
  ['[WEB-261] No horizontal overflow at 1024px (tablet landscape / lg breakpoint)', 1024, 768],
  ['[WEB-262] No horizontal overflow at 1280px (laptop)', 1280, 800],
  ['[WEB-263] No horizontal overflow at 1440px (desktop)', 1440, 900],
  ['[WEB-264] No horizontal overflow at 1920px (full HD) and content stays centred', 1920, 1080],
]

async function overflowingElements(page: Page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth
    return [...document.querySelectorAll('body *')]
      .filter((e) => {
        const r = e.getBoundingClientRect()
        if (r.width === 0) return false
        // ignore elements inside an overflow-hidden ancestor (they are clipped, not scrollable)
        let p = e.parentElement
        while (p && p !== document.body) { if (getComputedStyle(p).overflowX !== 'visible') return false; p = p.parentElement }
        return r.right > vw + 1
      })
      .slice(0, 5).map((e) => `${e.tagName}.${(e.getAttribute('class') ?? '').slice(0, 40)}`)
  })
}

async function cols(page: Page, selector: string) {
  return page.locator(selector).first().evaluate((e) => getComputedStyle(e).gridTemplateColumns.split(' ').length)
}

test.describe('Responsive layout', () => {
  for (const [title, width, height] of WIDTHS) {
    test(title, async ({ site, page }) => {
      await page.setViewportSize({ width, height })
      await site.goto('/')
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
      expect(await site.horizontalOverflow()).toBeLessThanOrEqual(0)
      expect(await overflowingElements(page)).toEqual([])
      if (width >= 1920) {
        const box = await page.locator('main section#problem > div').boundingBox()
        expect(Math.abs(box!.x + box!.width / 2 - width / 2)).toBeLessThan(2)
        expect(box!.width).toBeLessThanOrEqual(1152)
      }
    })
  }

  test('[WEB-265] Hero stats show 2 columns on phones and 4 columns from 640px', async ({ site, page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await site.goto('/')
    expect(await cols(page, '#top dl')).toBe(2)
    await page.setViewportSize({ width: 800, height: 900 })
    expect(await cols(page, '#top dl')).toBe(4)
  })

  test('[WEB-266] Course tabs use 2 / 5 / 1 columns on phone / tablet / desktop', async ({ site, page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await site.goto('/')
    expect(await cols(page, '#courses [role=tablist]')).toBe(2)
    await page.setViewportSize({ width: 768, height: 1024 })
    expect(await cols(page, '#courses [role=tablist]')).toBe(5)
    await page.setViewportSize({ width: 1280, height: 800 })
    expect(await cols(page, '#courses [role=tablist]')).toBe(1)
  })

  test('[WEB-267] Hero phone screenshots stay inside the viewport at 320px', async ({ site, page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await site.goto('/')
    const boxes = await page.locator('#top img').evaluateAll((is) => is.map((i) => { const r = i.getBoundingClientRect(); return [r.left, r.right] }))
    for (const [l, r] of boxes) { expect(l).toBeGreaterThanOrEqual(-12); expect(r).toBeLessThanOrEqual(332) }
  })

  test('[WEB-268] Problem cards stack on phones and sit in three columns on desktop', async ({ site, page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await site.goto('/')
    expect(await cols(page, '#problem div.grid')).toBe(1)
    await page.setViewportSize({ width: 1280, height: 800 })
    expect(await cols(page, '#problem div.grid')).toBe(3)
  })

  test('[WEB-269] Landscape small phone (740x360) has no overflow and shows the menu button', async ({ site, page }) => {
    await page.setViewportSize({ width: 740, height: 360 })
    await site.goto('/')
    expect(await site.horizontalOverflow()).toBeLessThanOrEqual(0)
    await expect(site.menuButton).toBeVisible()
  })

  test('[WEB-270] Under the hood nodes use 1 / 2 / 4 columns on phone / small tablet / desktop', async ({ site, page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await site.goto('/')
    expect(await cols(page, '#technology ol')).toBe(1)
    await page.setViewportSize({ width: 700, height: 900 })
    expect(await cols(page, '#technology ol')).toBe(2)
    await page.setViewportSize({ width: 1280, height: 800 })
    expect(await cols(page, '#technology ol')).toBe(4)
  })
})
