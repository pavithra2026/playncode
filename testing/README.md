# PlayNCode — Complete Software Testing Suite

This folder holds **all testing for PlayNCode**, kept separate from the app, backend and website code.
Nothing here changes how the app works: defects that the tests find are **documented**, not silently fixed.

| Area | Cases | Tooling | Folder |
|---|---|---|---|
| Mobile application | MOB-001 … MOB-300 | Espresso (separate Gradle module `:mobile-tests`) | [`mobile/`](mobile/) |
| Website | WEB-001 … WEB-300 | Playwright + axe (Chromium, Firefox, WebKit, phone, tablet) | [`website/`](website/) |
| Security | SEC-001 … SEC-300 | pytest, Semgrep, Trivy, gitleaks, npm audit, OWASP ZAP baseline, MobSF | [`security/`](security/) |
| Load & performance | PERF-001 … PERF-300 | k6 (smoke → load → stress/spike/soak/breakpoint, gradual) | [`performance/`](performance/) |

**1,200 test cases in total.** Each one has a stable ID, and every automated test puts that ID in its name
(`MOB_001_…`, `[WEB-001]`, `SEC-001`, `PERF-001`). That is how results flow back into Excel.

---

## 1. Folder layout

```
testing/
├── README.md                ← you are here
├── test-cases/
│   ├── catalog/*.json       ← single source of truth: 300 cases per area
│   ├── SCHEMA.md            ← fields of a test case
│   ├── validate_catalog.py  ← checks IDs, counts, duplicates, automation links
│   └── generate_workbook.py ← builds the Excel workbook (+ results workbook)
├── mobile/      website/      security/      performance/   ← one suite each, own README
├── backend-harness/         ← runs the PHP API with `php -S` (used by CI)
├── documentation/           ← DEFECTS-*.md: defects found, with evidence
└── tools/junit_summary.py   ← JUnit → Markdown summary (GitHub Actions)
```

## 2. One-time setup (Windows)

1. Do the normal project setup first (root `README.md`): XAMPP running (Apache **8080**, MySQL), database
   seeded with `php backend/setup_db.php`, Android Studio + an emulator, Node.js 20+.
2. Python 3.11+ packages:
   ```powershell
   pip install openpyxl pytest requests pytest-html jsonschema semgrep
   ```
3. Scanners and load tool:
   ```powershell
   winget install k6.k6 AquaSecurity.Trivy Gitleaks.Gitleaks
   ```
4. Website test dependencies:
   ```powershell
   cd testing/website; npm install; npx playwright install
   ```
5. Optional: Docker Desktop (needed only for the OWASP ZAP baseline and MobSF scans).

No secrets are needed for testing. API keys stay in `frontend/local.properties` (never committed); in CI use GitHub Secrets.

## 3. Running the tests

| Suite | Command (from the project root) |
|---|---|
| Mobile | `powershell testing/mobile/run-mobile-tests.ps1` (emulator must be running) |
| Website | `cd testing/website; npx playwright test` (add `--project=chromium` for one browser) |
| Security | `powershell testing/security/run-security-tests.ps1` |
| Performance (safe) | `powershell testing/performance/run-performance-tests.ps1 smoke` |
| Performance (heavier) | `… run-performance-tests.ps1 load` |
| Performance (extreme) | `… run-performance-tests.ps1 stress --confirm` — **stress, spike, soak, breakpoint, scalability and recovery refuse to start without `--confirm`**, and only run against localhost |

Each suite's own README lists every option.

## 4. The Excel workbook

```powershell
python testing/test-cases/validate_catalog.py            # all four catalogs must print OK
python testing/test-cases/generate_workbook.py           # plan workbook
python testing/test-cases/generate_workbook.py --results # plan + results workbook
```

* **`Complete_Software_Testing_Suite.xlsx`** (plan): the Summary Dashboard sheet and four test sheets
  (Mobile, Website, Security, Load & Performance), each with the 16 required columns. It has dropdowns for
  Status, Priority, Severity and Automation, colour coding, filters, frozen headers, and a formula-driven dashboard.
  **Every case starts as `Not Executed`.**
* **`Complete_Software_Testing_Suite_Results.xlsx`** (results): the same layout, with Actual Result and Status filled
  **only from real JUnit reports** found under `testing/*/reports/`. A case that was not run stays `Not Executed`.
  Nothing is ever marked Passed without a real run.

## 5. Reports

| Suite | HTML | JSON | JUnit XML |
|---|---|---|---|
| Mobile | `mobile/reports/html/` | — | `mobile/reports/junit/` |
| Website | `website/reports/html/` (regenerated each run, not committed) | `website/reports/results.json` | `website/reports/junit.xml` |
| Security | `security/reports/security-report.html` | `security/reports/scanner-summary.json` | `security/reports/junit.xml` |
| Performance | `performance/reports/*.md` + `PERFORMANCE-RESULTS.md` | `performance/reports/*-summary.json` | `performance/reports/junit-*.xml` |

Defects found, with evidence: [`documentation/`](documentation/).

**Reading results:** a *failed* test usually means the app has a real defect, and that defect is written up in
`documentation/DEFECTS-*.md`. Security tests that prove a vulnerability fail on purpose until it is fixed.
*Skipped* tests always print the reason.

## 6. GitHub Actions

| Workflow | Runs automatically | Manual (`workflow_dispatch`) |
|---|---|---|
| Mobile Application Automated Testing | push/PR touching app, backend or mobile tests | choose API level |
| Website Automated Testing | push/PR touching website or website tests | choose browser project |
| Security and Vulnerability Testing | every push/PR (safe static scans + API tests) | optional OWASP ZAP baseline |
| Load and Performance Testing | **never** | choose profile; heavy profiles need `confirm = true` |

Every workflow uploads its reports as artifacts and writes a pass/fail summary on the run page.

## 7. Known limitations (honest list)

* **Firefox** Playwright tests do not start on this Windows PC (a local Windows component error). They run in CI on Ubuntu.
* **OWASP ZAP and MobSF** need Docker; they were not run locally. ZAP is available in the security workflow.
* **Heavy performance profiles** (stress, spike, soak, breakpoint, scalability, recovery) are prepared but were
  not run automatically, on purpose. Results so far cover smoke and load.
* The website is a static showcase with no login, so login-related website cases test only the app's entry points.
* Code execution (JDoodle) and the AI chat (OpenRouter) need API keys in `frontend/local.properties`. Tests that need
  them are skipped when the keys are missing.
* Mobile tests run on a single emulator; device-farm or real-device cases are documented as manual.
