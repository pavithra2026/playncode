# PlayNCode website tests

End-to-end, accessibility, responsive, browser-security and front-end performance tests for the
PlayNCode marketing site in [`website/`](../../website) (React 19 + TypeScript + Vite + Tailwind v4).

The site is a single static page: Navbar, Hero, Problem, How it works (ARIA tabs), Features,
Courses (10 language tabs generated from `backend/seed/*.json`), a playable sample quiz, Under the hood,
FAQ, Download and Footer. It has **no login, registration, search or forms**, so none are tested here.
The 300 website cases (WEB-001 … WEB-300) cover what the site really has.

## Why Playwright Test

- One API for **Chromium, Firefox and WebKit**, plus phone/tablet emulation: the cross-browser cases
  run on every engine without extra code.
- Built-in web server management (builds and serves the production bundle), auto-waiting assertions,
  traces / screenshots / videos on failure, and JUnit / JSON / HTML reporters for CI.
- `@axe-core/playwright` adds automated WCAG checks inside the same tests.
- TypeScript, like the site itself.

## Structure

```
testing/website/
├── playwright.config.ts     projects, web server, reporters, artefact folders
├── package.json             scripts + devDependencies (@playwright/test, @axe-core/playwright)
├── tsconfig.json            type-checking for the tests (npm run typecheck)
├── pages/SitePage.ts        page objects: SitePage, HowItWorks, Courses, TryRound
├── support/
│   ├── fixtures.ts          test fixtures (page objects, console-error collector), viewport presets
│   ├── seed.ts              reads backend/seed/*.json – the oracle for course data
│   └── axe.ts               axe-core helper (fails on serious/critical WCAG violations)
├── tests/                   16 spec files, one per area (01-launch … 16-error-handling)
├── tools/generate_catalog.py  regenerates testing/test-cases/catalog/website.json from the test titles
└── reports/                 junit.xml, results.json (kept); html/ and test-results/ (git-ignored)
```

**Traceability rule:** every test title starts with its catalog ID, e.g.
`[WEB-001] Home page responds with HTTP 200`. The catalog's `automation_ref` is
`testing/website/tests/<spec>#<exact title>`, and the JUnit report can be mapped back to the
catalog by the `WEB-xxx` in each test name. Data-driven tests (courses, viewport widths) keep their
titles as string literals inside the spec so the reference stays greppable.

## Prerequisites

- Node.js 20+ (tested with 22.19) and npm
- The site's own dependencies: `npm install` (or `npm ci`) in `website/`
- Python 3.10+ only for the catalog tools

## Install

```powershell
cd testing/website
npm install
npx playwright install            # chromium, firefox, webkit
# Linux / CI also needs OS libraries:
npx playwright install --with-deps
```

## Run

All commands from `testing/website`:

| Command | What it does |
|---|---|
| `npm test` | All 5 projects: chromium, firefox, webkit, mobile (Pixel 7), tablet (iPad gen 7) |
| `npm run test:chromium` | Desktop Chromium only (fastest smoke run) |
| `npm run test:firefox` / `npm run test:webkit` | One desktop engine |
| `npm run test:mobile` | Phone + tablet emulation |
| `npx playwright test tests/08-courses.spec.ts` | One spec file |
| `npx playwright test -g "WEB-212"` | One case by ID |
| `npm run test:report` | Open the HTML report (`reports/html`) |
| `npm run typecheck` | Type-check all tests |
| `npm run test:list` | List every test (discovery check) |

The config's `webServer` runs
`npm --prefix ../../website run build && npm --prefix ../../website run preview -- --port 4173 --strictPort`
and waits for http://localhost:4173. Port 5173 (the developer's `npm run dev`) is not touched.
Locally an already running server on 4173 is reused; in CI (`CI=true`) a fresh one is always started.

To test another copy (for example a deployed staging site) set `WEBSITE_BASE_URL`; no server is started then:

```powershell
$env:WEBSITE_BASE_URL = "https://staging.example.org"; npx playwright test --project=chromium
```

Note: WEB-287 (no source maps) reads `website/dist` from disk, so it needs a local build.

## Reports and evidence

| Output | Location | In git |
|---|---|---|
| JUnit XML (CI dashboards, workbook mapping by WEB-ID) | `reports/junit.xml` | yes |
| JSON results | `reports/results.json` | yes |
| HTML report with traces | `reports/html/index.html` | no |
| Screenshots, videos, traces of failed tests | `reports/test-results/<test>/` | no |
| Screenshots referenced by defects | `reports/defects/` | yes |

axe scans attach `axe-results.json` (all violations, including moderate/minor) to each accessibility
test; performance tests attach their measured values (navigation timing, LCP, CLS, page weight).

### Interpreting results

- **passed** – the behaviour in the catalog's *expected result* was observed.
- **failed** – a site defect or a regression. Known defects are listed in
  [`testing/documentation/DEFECTS-website.md`](../documentation/DEFECTS-website.md); those tests are
  left failing on purpose so they turn green when the site is fixed.
- **skipped** – not applicable to that engine/device, always with a reason in the report
  (e.g. WebKit has no LCP API; hover styles do not exist on touch devices; Safari does not Tab to links).
- **flaky** – passed only on retry (CI retries once). Investigate; do not ignore.

## Catalog

```powershell
python testing/website/tools/generate_catalog.py        # rebuild website.json from test titles
python testing/test-cases/validate_catalog.py website   # must print OK
```

Change steps/expected results/priorities in `tools/generate_catalog.py`; scenario names come from the
test titles. 296 cases are automated, 4 are manual / not automatable (WEB-289 production security
headers, WEB-298 screen-reader walkthrough, WEB-299 social link previews, WEB-300 real-device visual review).

## GitHub Actions

```yaml
jobs:
  website-e2e:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
          cache-dependency-path: |
            website/package-lock.json
            testing/website/package-lock.json
      - run: npm ci
        working-directory: website
      - run: npm ci
        working-directory: testing/website
      - run: npx playwright install --with-deps
        working-directory: testing/website
      - run: npx playwright test
        working-directory: testing/website
        env:
          CI: 'true'
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: website-playwright-report
          path: |
            testing/website/reports/html
            testing/website/reports/junit.xml
            testing/website/reports/results.json
            testing/website/reports/test-results
```

With `CI=true` the config uses 2 workers, 1 retry and `forbidOnly`.

## Limitations

- Timing budgets (WEB-010, WEB-290, WEB-291) are measured against localhost, so they catch bundle /
  render regressions but say nothing about real-network field performance; the performance suite
  under `testing/performance` covers load testing.
- `vite preview` sends no security headers and answers every unknown path with `index.html`;
  production headers (WEB-289) must be checked manually on the real host.
- Mobile/tablet projects are emulated (viewport, touch, user agent) on Chromium/WebKit, not real devices
  (WEB-300 is the manual real-device pass).
- Firefox could not be executed on the development machine used to build this suite (Windows 11
  Insider build 26300: Playwright's Firefox binary fails to start with a side-by-side configuration error,
  `mozglue` dependent assembly not found). It runs normally on ubuntu-latest in GitHub Actions.
- Screen-reader output, colour perception and visual polish need a human (WEB-298, WEB-300).
