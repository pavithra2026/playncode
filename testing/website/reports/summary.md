# Website suite – last local run

- Date: 2026-12-23 07:09 UTC (27.2 min), Playwright 1.66.1, 4 workers, Windows 11
- Target: production build of `website/` served by `vite preview` on http://localhost:4173
- Catalog: 300 cases (296 automated, 4 manual / not automatable)

| Project | Executed | Passed | Failed | Skipped | Flaky |
|---|---|---|---|---|---|
| chromium | 296 | 287 | 9 | 0 | 0 |
| webkit | 296 | 280 | 9 | 7 | 0 |
| mobile (Pixel 7) | 296 | 285 | 9 | 2 | 0 |
| tablet (iPad gen 7) | 296 | 278 | 9 | 9 | 0 |
| firefox | not run | – | – | – | – |
| **Total** | **1184** | **1130** | **36** | **18** | **0** |

All 36 failures are the same 9 cases on every project and are real site defects:
WEB-013, WEB-131, WEB-132, WEB-256, WEB-271, WEB-274, WEB-275, WEB-277, WEB-297
(see `testing/documentation/DEFECTS-website.md`).

Skips (by design, reason in report): WebKit/iPad cannot Tab to links (WEB-053, 278, 279), no LCP API in WebKit (WEB-291),
WebKit lazy-load thresholds (WEB-251), Chromium-only instrumentation (WEB-285, WEB-292), no hover on touch devices (WEB-052, 244).

Firefox: `browserType.launch: spawn UNKNOWN` – the Playwright Firefox build fails to start on this Windows Insider
build (SideBySide: dependent assembly `mozglue` not found), even after `npx playwright install --force firefox`.
Runs on ubuntu-latest in CI.
