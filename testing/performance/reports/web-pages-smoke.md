# web-pages - profile `smoke`

Generated 2026-12-23T06:59:33.019Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 41.0 s | 1407 | 34.28 | 0.00 % | 100.00 % | 16.8 ms | 45.1 ms | 69.3 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| web_css | 78 | 1.90 | 16.7 | 29.6 | 34.6 | 65.5 | 74.3 | 0.00 % | 46372 |
| web_font | 234 | 5.70 | 16.7 | 32.4 | 41.8 | 66.0 | 68.3 | 0.00 % | 37319 |
| web_html | 78 | 1.90 | 3.8 | 25.4 | 29.6 | 70.3 | 87.7 | 0.00 % | 1223 |
| web_icon | 156 | 3.80 | 15.4 | 32.7 | 43.7 | 66.2 | 70.4 | 0.00 % | 24080 |
| web_image | 702 | 17.10 | 17.6 | 34.1 | 42.2 | 68.9 | 96.4 | 0.00 % | 27983 |
| web_js | 78 | 1.90 | 36.9 | 62.3 | 82.1 | 116.4 | 130.3 | 0.00 % | 271168 |
| web_spa_route | 78 | 1.90 | 3.8 | 5.7 | 6.6 | 8.7 | 11.3 | 0.00 % | 1223 |

## Catalog cases: 21 passed, 0 failed, 4 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-155 index.html p50 < 50 ms (smoke) | PASSED | http_req_duration{ep:web_html} med<50 | med=3.8 ms (n=78) |
| PERF-156 index.html p95 < 200 ms (smoke) | PASSED | http_req_duration{ep:web_html} p(95)<200 | p(95)=29.6 ms (n=78) |
| PERF-157 index.html p99 < 500 ms (smoke) | PASSED | http_req_duration{ep:web_html} p(99)<500 | p(99)=70.3 ms (n=78) |
| PERF-158 index.html served with title and #root under load | PASSED | checks{perf:PERF-158} rate>0.99 | rate=100.00 % (78 pass / 0 fail) |
| PERF-159 JS bundle p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:web_js} p(95)<300 | p(95)=82.1 ms (n=78) |
| PERF-160 CSS bundle p95 < 200 ms (smoke) | PASSED | http_req_duration{ep:web_css} p(95)<200 | p(95)=34.6 ms (n=78) |
| PERF-161 WebP images p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:web_image} p(95)<300 | p(95)=42.2 ms (n=702) |
| PERF-162 latin web fonts p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:web_font} p(95)<300 | p(95)=41.8 ms (n=234) |
| PERF-163 favicon / touch icons p95 < 200 ms (smoke) | PASSED | http_req_duration{ep:web_icon} p(95)<200 | p(95)=43.7 ms (n=156) |
| PERF-164 full page load (HTML + all assets) p95 < 1500 ms (smoke) | PASSED | page_load_ms p(95)<1500 | p(95)=180.3 ms (n=78) |
| PERF-165 all page assets load with 200 under load | PASSED | checks{perf:PERF-165} rate>0.99 | rate=100.00 % (78 pass / 0 fail) |
| PERF-166 total page weight < 2.5 MB | PASSED | page_bytes max<2621440 | max=730729 (n=78) |
| PERF-167 main JS bundle < 600 KB | PASSED | js_bytes max<614400 | max=271168 (n=78) |
| PERF-168 deep-link /learn p95 < 200 ms (smoke) | PASSED | http_req_duration{ep:web_spa_route} p(95)<200 | p(95)=6.6 ms (n=78) |
| PERF-169 deep link falls back to index.html under load | PASSED | checks{perf:PERF-169} rate>0.99 | rate=100.00 % (78 pass / 0 fail) |
| PERF-170 assets served with correct Content-Type | PASSED | checks{perf:PERF-170} rate>0.99 | rate=100.00 % (78 pass / 0 fail) |
| PERF-171 website error rate < 1 % (smoke) | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 1407 requests) |
| PERF-172 website throughput >= 10 req/s (smoke) | PASSED | http_reqs rate>=10 | rate=34.278 |
| PERF-173 full page load p95 < 3000 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-174 index.html p95 < 500 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-175 website error rate < 1 % (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-176 website throughput >= 50 req/s (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-177 index.html TTFB p95 < 100 ms (smoke) | PASSED | http_req_waiting{ep:web_html} p(95)<100 | p(95)=29.4 ms (n=78) |
| PERF-178 asset requests wait < 50 ms for a connection (p95, smoke) | PASSED | http_req_blocked{kind:static} p(95)<50 | p(95)=0.0 ms (n=1404) |
| PERF-179 assets carry cache validators | PASSED | checks{perf:PERF-179} rate>0.99 | rate=100.00 % (78 pass / 0 fail) |
