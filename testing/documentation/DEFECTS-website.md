# Website defects found by the Playwright suite

Source under test: `website/` (not modified). Suite: `testing/website` (Playwright 1.66.1).
Run: 2027-01-02 (first run 2026-12-23), local production build served by `vite preview` on http://localhost:4173,
projects **chromium, webkit, mobile (Pixel 7), tablet (iPad gen 7)**. Firefox could not be launched on this
machine (see README limitations).
Evidence: `testing/website/reports/junit.xml`, `reports/results.json`, screenshots in `testing/website/reports/defects/`.

All defects below are fixed. Final result: 296 cases pass, 1 fails (WEB-289: GitHub Pages does not let the site set its own
security headers), 3 were not run. Before the fixes they failed on all four executed projects.

| ID | Severity | Cases | Title |
|---|---|---|---|
| DEF-WEB-001 | Major | WEB-131, WEB-132 | **Fixed 2027-01-01.** How it works: arrow keys change the step but not the focus; second arrow press is lost |
| DEF-WEB-002 | Minor | WEB-297 | **Fixed 2027-01-01.** Blank page when JavaScript is disabled (no `<noscript>` fallback) |
| DEF-WEB-003 | Major | WEB-013 | **Fixed 2026-12-26.** Deep links such as `/#faq` open at the top of the page |
| DEF-WEB-004 | Minor | WEB-256 | **Fixed 2027-01-01.** 8px horizontal scroll at 320px width (Courses tab grid) |
| DEF-WEB-005 | Major | WEB-271, WEB-275, WEB-277 | **Fixed 2027-01-01.** Primary buttons: white on #008B79 is 4.22:1 (< 4.5:1 WCAG AA) |
| DEF-WEB-006 | Minor | WEB-271, WEB-274 | **Fixed 2027-01-01.** Course language monograms fail colour contrast (2.24–4.46:1) |
| OBS-WEB-001 | Observation | WEB-295 | Every unknown path returns the home page with HTTP 200 (soft 404) |

---

## DEF-WEB-001 – How it works tabs: focus does not follow the arrow keys

- **Test:** `testing/website/tests/07-how-it-works.spec.ts` – `[WEB-131] Arrow key moves keyboard focus to the newly selected tab`,
  `[WEB-132] Pressing ArrowDown twice from step 1 reaches step 3`
- **Browsers:** chromium, webkit, mobile, tablet (all failed)
- **Steps:** focus “Step 1 · Learn”, press ArrowDown (twice for WEB-132).
- **Expected:** step 2 is selected *and focused* (WAI-ARIA tabs pattern, roving tabindex); a second ArrowDown selects step 3.
- **Actual:** step 2 is selected but focus stays on step 1, which now has `tabindex="-1"`. The second ArrowDown is
  handled by step 1's own handler (`setActive((0 + 1) % 3)`), so the selection stays on step 2. Keyboard users
  can never reach step 3 with the arrows.
- **Cause:** `website/src/sections/HowItWorks.tsx` `onKeyDown` calls `setActive(...)` but never moves focus to the new tab.
  Fix suggestion: keep refs to the tab buttons and call `.focus()` on the newly active one.
- **Evidence:** `testing/website/reports/defects/WEB-131-chromium.png`, `WEB-132-chromium.png`, `WEB-131-mobile.png`, `WEB-132-mobile.png`

## DEF-WEB-002 – No content without JavaScript

- **Test:** `tests/16-error-handling.spec.ts` – `[WEB-297] With JavaScript disabled a noscript message tells the visitor to enable JavaScript`
- **Browsers:** chromium, webkit, mobile, tablet
- **Expected:** some visible text (e.g. a `<noscript>` message or static fallback content).
- **Actual:** visible body text length 0 – `index.html` contains only `<div id="root"></div>`. (WEB-296 confirms title and
  meta description are still served.)
- **Evidence:** `reports/defects/WEB-297-chromium.png`

## DEF-WEB-003 – Deep links to a section do not scroll

> **Fixed 2026-12-26** in `website/src/motion.ts`. WEB-013 now passes on chromium, webkit, mobile and tablet.
> The 2026-12-31 test reports and the Excel results include this fix.

- **Test:** `tests/01-launch.spec.ts` – `[WEB-013] Opening a deep link with a hash lands on that section`
- **Browsers:** chromium, webkit, mobile, tablet
- **Steps:** open `http://localhost:4173/#faq` directly (new tab / shared link).
- **Expected:** the FAQ section is scrolled into view.
- **Actual:** `scrollY` stays 0; the FAQ section is ~7,600px below the viewport (measured in Chromium and WebKit
  1.5 s after load). The browser tries to jump to `#faq` before React has rendered the element, and the app does
  not retry. In-page links work (WEB-038..041), only arriving with a hash is broken.
- **Fix suggestion:** after the first render, `document.getElementById(location.hash.slice(1))?.scrollIntoView()`.
- **Evidence:** `reports/defects/WEB-013-chromium.png`, `WEB-013-mobile.png`

## DEF-WEB-004 – Horizontal overflow at 320px

- **Test:** `tests/12-responsive.spec.ts` – `[WEB-256] No horizontal overflow at 320px (small phone, WCAG reflow)`
- **Browsers:** chromium, webkit, mobile, tablet (viewport forced to 320×640)
- **Expected:** `scrollWidth == clientWidth` (WCAG 1.4.10 Reflow).
- **Actual:** `scrollWidth - clientWidth = 8`. Offending elements: the Courses tablist
  (`div.grid.grid-cols-2 … lg:grid-cols-1`), its tab buttons and the course panel end at x = 327.9px.
  The two grid columns do not shrink below their content's min-content width. 360px and wider pass.
- **Fix suggestion:** `grid-cols-[repeat(2,minmax(0,1fr))]` and/or `min-w-0` on the tab buttons.
- **Evidence:** `reports/defects/WEB-256-chromium.png`

## DEF-WEB-005 – Primary button text contrast below WCAG AA

- **Tests:** `tests/13-accessibility.spec.ts` – `[WEB-271] Full page has no serious or critical axe violations`,
  `[WEB-275] Sample quiz passes axe scan before, after answering and on the result screen`,
  `[WEB-277] Header with the mobile menu open passes axe scan`
- **Browsers:** chromium, webkit, mobile, tablet
- **Actual (axe-core `color-contrast`, serious):** “Element has insufficient color contrast of 4.22
  (foreground #ffffff, background #008b79, font size 11.3pt (15px), font weight normal)”. Affects the header
  “Get the app” (`.h-10`), the mobile-menu “Get the app” (`.mb-2`) and the result-screen “Get the app” button.
  15px semibold is not “large text”, so 4.5:1 is required.
- **Fix suggestion:** use `brand-700` (#036F62) as the button background, or larger/bolder text.
- **Evidence:** axe JSON attached to each test in the HTML report; `reports/defects/WEB-271-chromium.png`,
  `WEB-275-chromium.png`, `WEB-277-chromium.png`

## DEF-WEB-006 – Course monogram contrast

- **Tests:** `[WEB-271]`, `[WEB-274] Features and Courses sections pass axe scan`
- **Browsers:** chromium, webkit, mobile, tablet
- **Actual (axe `color-contrast`, serious):** 11px bold monograms in the Courses tabs:
  JavaScript #c9a400 on #fbf8eb **2.24:1**, Java #e76f00 on #fdf3eb 2.87:1, HTML 3.5:1, PHP 3.63:1, Kotlin 4.15:1,
  Python 4.36:1, CSS 4.46:1; the 13px Python monogram in the panel 4.16:1. The monograms are `aria-hidden`, so
  screen-reader users are unaffected, but sighted low-vision users are.
- **Evidence:** `reports/defects/WEB-274-chromium.png`

## OBS-WEB-001 – Soft 404 (observation, not counted as a failure)

- **Test:** `tests/16-error-handling.spec.ts` – `[WEB-295] Unknown path is answered with the home page (SPA fallback, HTTP 200)` (passes; it records the behaviour).
- `vite preview` answers every unknown path – including `/does-not-exist`, `/foo/bar.html` and even a missing
  `/assets/missing.js` – with `index.html` and HTTP 200. The site has no 404 page. When the site is deployed,
  configure the host to return 404 for unknown paths (search engines treat soft 404s as duplicate content).
