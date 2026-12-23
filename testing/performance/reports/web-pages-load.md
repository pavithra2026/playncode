# web-pages - profile `load`

Generated 2026-12-23T07:23:28.401Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 120.8 s | 25239 | 208.89 | 0.00 % | 100.00 % | 20.6 ms | 77.9 ms | 118.6 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| web_css | 1402 | 11.60 | 19.7 | 54.8 | 66.0 | 88.9 | 154.5 | 0.00 % | 46372 |
| web_font | 4206 | 34.81 | 20.1 | 57.9 | 69.2 | 95.0 | 192.9 | 0.00 % | 37319 |
| web_html | 1402 | 11.60 | 16.6 | 74.3 | 93.1 | 131.7 | 189.4 | 0.00 % | 1223 |
| web_icon | 2804 | 23.21 | 18.6 | 57.6 | 70.4 | 108.4 | 207.4 | 0.00 % | 24080 |
| web_image | 12618 | 104.43 | 20.0 | 57.6 | 70.3 | 101.8 | 196.0 | 0.00 % | 27983 |
| web_js | 1402 | 11.60 | 35.9 | 113.2 | 139.3 | 191.0 | 252.7 | 0.00 % | 271168 |
| web_spa_route | 1402 | 11.60 | 18.1 | 75.2 | 97.0 | 138.5 | 167.0 | 0.00 % | 1223 |

## Catalog cases: 11 passed, 0 failed, 14 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-155 index.html p50 < 50 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-156 index.html p95 < 200 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-157 index.html p99 < 500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-158 index.html served with title and #root under load | PASSED | checks{perf:PERF-158} rate>0.99 | rate=100.00 % (1402 pass / 0 fail) |
| PERF-159 JS bundle p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-160 CSS bundle p95 < 200 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-161 WebP images p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-162 latin web fonts p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-163 favicon / touch icons p95 < 200 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-164 full page load (HTML + all assets) p95 < 1500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-165 all page assets load with 200 under load | PASSED | checks{perf:PERF-165} rate>0.99 | rate=100.00 % (1402 pass / 0 fail) |
| PERF-166 total page weight < 2.5 MB | PASSED | page_bytes max<2621440 | max=730729 (n=1402) |
| PERF-167 main JS bundle < 600 KB | PASSED | js_bytes max<614400 | max=271168 (n=1402) |
| PERF-168 deep-link /learn p95 < 200 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-169 deep link falls back to index.html under load | PASSED | checks{perf:PERF-169} rate>0.99 | rate=100.00 % (1402 pass / 0 fail) |
| PERF-170 assets served with correct Content-Type | PASSED | checks{perf:PERF-170} rate>0.99 | rate=100.00 % (1402 pass / 0 fail) |
| PERF-171 website error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-172 website throughput >= 10 req/s (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-173 full page load p95 < 3000 ms (load) | PASSED | page_load_ms p(95)<3000 | p(95)=305.0 ms (n=1402) |
| PERF-174 index.html p95 < 500 ms (load) | PASSED | http_req_duration{ep:web_html} p(95)<500 | p(95)=93.1 ms (n=1402) |
| PERF-175 website error rate < 1 % (load) | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 25239 requests) |
| PERF-176 website throughput >= 50 req/s (load) | PASSED | http_reqs rate>=50 | rate=209 |
| PERF-177 index.html TTFB p95 < 100 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-178 asset requests wait < 50 ms for a connection (p95, smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-179 assets carry cache validators | PASSED | checks{perf:PERF-179} rate>0.99 | rate=100.00 % (1402 pass / 0 fail) |
