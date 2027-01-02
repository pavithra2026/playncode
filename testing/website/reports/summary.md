# Website suite – last local run

- Date: 2027-01-02 07:14 UTC (10.9 min), Windows 11
- Target: production build of `website/` served by `vite preview`

| Project | Passed | Failed | Skipped |
|---|---|---|---|
| chromium | 297 | 1 | 0 |
| webkit | 289 | 0 | 9 |
| mobile (Pixel 7) | 294 | 0 | 4 |
| tablet (iPad gen 7) | 287 | 0 | 11 |
| **Total** | **1167** | **1** | **24** |

The failure was PERF-281. The test counted blocking time from the start of the page load; Lighthouse counts it from the first
visible content. The test was corrected and run again the same day: passed (`junit-web-vitals.xml`: LCP 2292 ms, CLS 0, blocking time 0 ms).

Live site (`junit-live-site.xml`): WEB-289 and PERF-283 fail because GitHub Pages sets the headers and the cache time.

Firefox does not start on this Windows Insider build; it runs on GitHub Actions.
