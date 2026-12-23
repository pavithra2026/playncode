import { test, expect, PHONE } from '../support/fixtures'

test.use({ viewport: PHONE })

test.describe('Mobile menu', () => {
  test.beforeEach(async ({ site }) => { await site.goto('/') })

  test('[WEB-066] Hamburger button is shown and desktop nav hidden below 768px', async ({ site }) => {
    await expect(site.menuButton).toBeVisible()
    await expect(site.mainNav).toBeHidden()
  })

  test('[WEB-067] Menu button starts collapsed with aria-expanded="false"', async ({ site }) => {
    await expect(site.menuButton).toHaveAttribute('aria-expanded', 'false')
    await expect(site.menuButton).toHaveAccessibleName('Open menu')
    await expect(site.mobileMenu).toHaveCount(0)
  })

  test('[WEB-068] Tapping the menu button opens the mobile menu', async ({ site }) => {
    await site.menuButton.click()
    await expect(site.mobileMenu).toBeVisible()
    await expect(site.menuButton).toHaveAttribute('aria-expanded', 'true')
  })

  test('[WEB-069] Open menu button is relabelled "Close menu"', async ({ site }) => {
    await site.menuButton.click()
    await expect(site.menuButton).toHaveAccessibleName('Close menu')
  })

  test('[WEB-070] aria-controls of the menu button references the menu element', async ({ site }) => {
    await site.menuButton.click()
    const id = await site.menuButton.getAttribute('aria-controls')
    await expect(site.page.locator(`#${id}`)).toBeVisible()
  })

  test('[WEB-071] Mobile menu lists the four section links plus "Get the app"', async ({ site }) => {
    await site.menuButton.click()
    await expect(site.mobileMenu.getByRole('link')).toHaveText(['How it works', 'Features', 'Courses', 'FAQ', 'Get the app'])
  })

  test('[WEB-072] Mobile menu is exposed as a navigation landmark named "Mobile"', async ({ site, page }) => {
    await site.menuButton.click()
    await expect(page.getByRole('navigation', { name: 'Mobile' })).toBeVisible()
  })

  test('[WEB-073] Tapping the menu button again closes the menu', async ({ site }) => {
    await site.menuButton.click()
    await site.menuButton.click()
    await expect(site.mobileMenu).toHaveCount(0)
    await expect(site.menuButton).toHaveAttribute('aria-expanded', 'false')
  })

  test('[WEB-074] Choosing a menu link closes the menu and navigates to the section', async ({ site, page }) => {
    await site.menuButton.click()
    await site.mobileMenu.getByRole('link', { name: 'Courses' }).click()
    await expect(site.mobileMenu).toHaveCount(0)
    await expect(page).toHaveURL(/#courses$/)
    await expect(page.locator('#courses h2')).toBeInViewport()
  })

  test('[WEB-075] Menu "Get the app" closes the menu and jumps to Download', async ({ site, page }) => {
    await site.menuButton.click()
    await site.mobileMenu.getByRole('link', { name: 'Get the app' }).click()
    await expect(site.mobileMenu).toHaveCount(0)
    await expect(page).toHaveURL(/#download$/)
  })

  test('[WEB-076] Logo tap closes an open menu', async ({ site, page }) => {
    await site.menuButton.click()
    await page.getByRole('link', { name: 'PlayNCode home' }).click()
    await expect(site.mobileMenu).toHaveCount(0)
  })

  test('[WEB-077] Header shows a solid background while the menu is open at scroll 0', async ({ site }) => {
    await expect(site.header).toHaveClass(/border-transparent/)
    await site.menuButton.click()
    await expect(site.header).toHaveClass(/backdrop-blur-xl/)
  })

  test('[WEB-078] Menu button has a touch target of at least 40x40 px', async ({ site }) => {
    const box = (await site.menuButton.boundingBox())!
    expect(box.width).toBeGreaterThanOrEqual(40)
    expect(box.height).toBeGreaterThanOrEqual(40)
  })

  test('[WEB-079] Mobile menu links have touch targets at least 44px tall', async ({ site }) => {
    await site.menuButton.click()
    const heights = await site.mobileMenu.getByRole('link').evaluateAll((as) => as.map((a) => a.getBoundingClientRect().height))
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(44)
  })

  test('[WEB-080] Menu can be opened and operated with the keyboard', async ({ site, page }) => {
    await site.menuButton.focus()
    await page.keyboard.press('Enter')
    await expect(site.mobileMenu).toBeVisible()
    await site.mobileMenu.getByRole('link', { name: 'FAQ' }).focus()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#faq$/)
    await expect(site.mobileMenu).toHaveCount(0)
  })
})
