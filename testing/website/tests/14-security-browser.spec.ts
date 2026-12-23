import { test, expect } from '../support/fixtures'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { WEBSITE_DIR } from '../support/seed'

test.describe('Browser-side security & privacy', () => {
  test('[WEB-283] Page makes no third-party requests (fonts and images are self-hosted)', async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin
    const foreign: string[] = []
    page.on('request', (r) => { const u = r.url(); if (!u.startsWith(origin) && !u.startsWith('data:')) foreign.push(u) })
    await page.goto('/')
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForLoadState('networkidle')
    expect(foreign).toEqual([])
  })

  test('[WEB-284] Served JS/CSS bundles contain no secrets, API keys or private keys', async ({ page, request }) => {
    await page.goto('/')
    const urls = await page.evaluate(() => performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /\.(js|css)$/.test(n)))
    expect(urls.length).toBeGreaterThan(0)
    const patterns: [string, RegExp][] = [
      ['AWS access key', /AKIA[0-9A-Z]{16}/], ['Google API key', /AIza[0-9A-Za-z_-]{35}/],
      ['GitHub token', /gh[pousr]_[0-9A-Za-z]{36}/], ['OpenAI-style key', /sk-[A-Za-z0-9]{32,}/],
      ['private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/], ['JWT', /eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\./],
      ['password assignment', /password\s*[:=]\s*["'][^"']{4,}["']/i], ['DB connection string', /mysql:\/\/[^\s"']+:[^\s"']+@/],
    ]
    const hits: string[] = []
    for (const u of [page.url(), ...urls]) {
      const body = await (await request.get(u)).text()
      for (const [name, re] of patterns) if (re.test(body)) hits.push(`${name} in ${u}`)
    }
    expect(hits).toEqual([])
  })

  test('[WEB-285] Application never calls eval() or new Function() at runtime', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Instrumentation via init script is engine independent; run once on Chromium')
    await page.addInitScript(() => {
      const w = window as unknown as { __evalCalls: string[] }
      w.__evalCalls = []
      const origEval = window.eval
      // Playwright's own page.evaluate() goes through eval in a "UtilityScript" frame: ignore those calls.
      const record = (kind: string) => { const st = new Error().stack ?? ''; if (!st.includes('UtilityScript')) w.__evalCalls.push(`${kind}: ${st.split('\n').slice(2, 4).join(' | ')}`) }
      window.eval = function (x: string) { record('eval'); return origEval(x) } as typeof eval
      const OrigFunction = Function
      window.Function = new Proxy(OrigFunction, { construct(t, a) { record('Function'); return Reflect.construct(t, a) }, apply(t, th, a) { record('Function'); return Reflect.apply(t, th, a) } })
    })
    await page.goto('/')
    await page.locator('#courses [role=tab]').nth(3).click()
    await page.locator('#try [role=group] button').first().click()
    expect(await page.evaluate(() => (window as unknown as { __evalCalls: string[] }).__evalCalls)).toEqual([])
  })

  test('[WEB-286] Built HTML has no inline scripts or inline event-handler attributes', async ({ page, request }) => {
    const html = await (await request.get('/')).text()
    expect(html).not.toMatch(/<script(?![^>]*\bsrc=)[^>]*>/i)
    await page.goto('/')
    const handlers = await page.evaluate(() => [...document.querySelectorAll('*')].flatMap((e) => [...e.attributes].filter((a) => /^on/i.test(a.name)).map((a) => `${e.tagName}[${a.name}]`)))
    expect(handlers).toEqual([])
  })

  test('[WEB-287] Production build publishes no source maps', async () => {
    const dir = resolve(WEBSITE_DIR, 'dist', 'assets')
    const files = readdirSync(dir)
    expect(files.filter((f) => f.endsWith('.map'))).toEqual([])
    const js = files.filter((f) => f.endsWith('.js'))
    for (const f of js) expect(readFileSync(resolve(dir, f), 'utf-8'), f).not.toContain('sourceMappingURL')
  })

  test('[WEB-288] Page collects no user data (no forms, inputs, cookies or storage writes)', async ({ site, page, context }) => {
    await site.goto('/')
    await page.locator('#try [role=group] button').first().click()
    await expect(page.locator('form, input, textarea, select')).toHaveCount(0)
    expect(await context.cookies()).toEqual([])
    expect(await page.evaluate(() => [localStorage.length, sessionStorage.length])).toEqual([0, 0])
  })
})
