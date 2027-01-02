# web-pages - profile `load`

Generated 2027-01-02T09:12:51.378Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 120.2 s | 28713 | 238.95 | 0.00 % | 100.00 % | 4.3 ms | 10.2 ms | 15.0 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| web_css | 1595 | 13.27 | 4.2 | 7.6 | 8.8 | 11.3 | 17.9 | 0.00 % | 47542 |
| web_font | 4785 | 39.82 | 4.4 | 7.8 | 9.1 | 12.0 | 24.0 | 0.00 % | 37319 |
| web_html | 1595 | 13.27 | 2.8 | 6.8 | 9.0 | 14.1 | 20.2 | 0.00 % | 1922 |
| web_icon | 3190 | 26.55 | 3.6 | 7.4 | 9.3 | 13.1 | 20.6 | 0.00 % | 24080 |
| web_image | 14355 | 119.46 | 4.5 | 8.0 | 9.7 | 13.3 | 27.2 | 0.00 % | 27983 |
| web_js | 1595 | 13.27 | 8.5 | 15.0 | 17.7 | 23.6 | 28.6 | 0.00 % | 297207 |
| web_spa_route | 1595 | 13.27 | 2.8 | 6.8 | 9.3 | 16.6 | 22.4 | 0.00 % | 1922 |

## Catalog cases: 11 passed, 0 failed, 14 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-155 index.html p50 < 50 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-156 index.html p95 < 200 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-157 index.html p99 < 500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-158 index.html served with title and #root under load | PASSED | checks{perf:PERF-158} rate>0.99 | rate=100.00 % (1595 pass / 0 fail) |
| PERF-159 JS bundle p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-160 CSS bundle p95 < 200 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-161 WebP images p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-162 latin web fonts p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-163 favicon / touch icons p95 < 200 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-164 full page load (HTML + all assets) p95 < 1500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-165 all page assets load with 200 under load | PASSED | checks{perf:PERF-165} rate>0.99 | rate=100.00 % (1595 pass / 0 fail) |
| PERF-166 total page weight < 2.5 MB | PASSED | page_bytes max<2621440 | max=758637 (n=1595) |
| PERF-167 main JS bundle < 600 KB | PASSED | js_bytes max<614400 | max=297207 (n=1595) |
| PERF-168 deep-link /learn p95 < 200 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-169 deep link falls back to index.html under load | PASSED | checks{perf:PERF-169} rate>0.99 | rate=100.00 % (1595 pass / 0 fail) |
| PERF-170 assets served with correct Content-Type | PASSED | checks{perf:PERF-170} rate>0.99 | rate=100.00 % (1595 pass / 0 fail) |
| PERF-171 website error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-172 website throughput >= 10 req/s (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-173 full page load p95 < 3000 ms (load) | PASSED | page_load_ms p(95)<3000 | p(95)=35.0 ms (n=1595) |
| PERF-174 index.html p95 < 500 ms (load) | PASSED | http_req_duration{ep:web_html} p(95)<500 | p(95)=9.0 ms (n=1595) |
| PERF-175 website error rate < 1 % (load) | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 28713 requests) |
| PERF-176 website throughput >= 50 req/s (load) | PASSED | http_reqs rate>=50 | rate=239 |
| PERF-177 index.html TTFB p95 < 100 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-178 asset requests wait < 50 ms for a connection (p95, smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-179 assets carry cache validators | PASSED | checks{perf:PERF-179} rate>0.99 | rate=100.00 % (1595 pass / 0 fail) |
