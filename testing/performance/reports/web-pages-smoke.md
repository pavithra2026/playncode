# web-pages - profile `smoke`

Generated 2027-01-02T09:22:10.461Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 41.0 s | 1515 | 36.98 | 0.00 % | 100.00 % | 4.8 ms | 10.1 ms | 12.3 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| web_css | 84 | 2.05 | 4.9 | 7.9 | 9.8 | 12.3 | 13.4 | 0.00 % | 47542 |
| web_font | 252 | 6.15 | 4.7 | 7.3 | 8.4 | 11.6 | 12.1 | 0.00 % | 37319 |
| web_html | 84 | 2.05 | 3.0 | 3.8 | 4.0 | 5.4 | 7.4 | 0.00 % | 1922 |
| web_icon | 168 | 4.10 | 4.3 | 6.4 | 9.6 | 12.8 | 13.1 | 0.00 % | 24080 |
| web_image | 756 | 18.45 | 5.1 | 7.2 | 8.6 | 11.6 | 14.0 | 0.00 % | 27983 |
| web_js | 84 | 2.05 | 9.7 | 11.8 | 15.9 | 22.1 | 25.0 | 0.00 % | 297207 |
| web_spa_route | 84 | 2.05 | 2.8 | 3.3 | 3.4 | 4.8 | 8.2 | 0.00 % | 1922 |

## Catalog cases: 21 passed, 0 failed, 4 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-155 index.html p50 < 50 ms (smoke) | PASSED | http_req_duration{ep:web_html} med<50 | med=3.0 ms (n=84) |
| PERF-156 index.html p95 < 200 ms (smoke) | PASSED | http_req_duration{ep:web_html} p(95)<200 | p(95)=4.0 ms (n=84) |
| PERF-157 index.html p99 < 500 ms (smoke) | PASSED | http_req_duration{ep:web_html} p(99)<500 | p(99)=5.4 ms (n=84) |
| PERF-158 index.html served with title and #root under load | PASSED | checks{perf:PERF-158} rate>0.99 | rate=100.00 % (84 pass / 0 fail) |
| PERF-159 JS bundle p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:web_js} p(95)<300 | p(95)=15.9 ms (n=84) |
| PERF-160 CSS bundle p95 < 200 ms (smoke) | PASSED | http_req_duration{ep:web_css} p(95)<200 | p(95)=9.8 ms (n=84) |
| PERF-161 WebP images p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:web_image} p(95)<300 | p(95)=8.6 ms (n=756) |
| PERF-162 latin web fonts p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:web_font} p(95)<300 | p(95)=8.4 ms (n=252) |
| PERF-163 favicon / touch icons p95 < 200 ms (smoke) | PASSED | http_req_duration{ep:web_icon} p(95)<200 | p(95)=9.6 ms (n=168) |
| PERF-164 full page load (HTML + all assets) p95 < 1500 ms (smoke) | PASSED | page_load_ms p(95)<1500 | p(95)=27.7 ms (n=84) |
| PERF-165 all page assets load with 200 under load | PASSED | checks{perf:PERF-165} rate>0.99 | rate=100.00 % (84 pass / 0 fail) |
| PERF-166 total page weight < 2.5 MB | PASSED | page_bytes max<2621440 | max=758637 (n=84) |
| PERF-167 main JS bundle < 600 KB | PASSED | js_bytes max<614400 | max=297207 (n=84) |
| PERF-168 deep-link /learn p95 < 200 ms (smoke) | PASSED | http_req_duration{ep:web_spa_route} p(95)<200 | p(95)=3.4 ms (n=84) |
| PERF-169 deep link falls back to index.html under load | PASSED | checks{perf:PERF-169} rate>0.99 | rate=100.00 % (84 pass / 0 fail) |
| PERF-170 assets served with correct Content-Type | PASSED | checks{perf:PERF-170} rate>0.99 | rate=100.00 % (84 pass / 0 fail) |
| PERF-171 website error rate < 1 % (smoke) | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 1515 requests) |
| PERF-172 website throughput >= 10 req/s (smoke) | PASSED | http_reqs rate>=10 | rate=36.981 |
| PERF-173 full page load p95 < 3000 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-174 index.html p95 < 500 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-175 website error rate < 1 % (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-176 website throughput >= 50 req/s (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-177 index.html TTFB p95 < 100 ms (smoke) | PASSED | http_req_waiting{ep:web_html} p(95)<100 | p(95)=3.5 ms (n=84) |
| PERF-178 asset requests wait < 50 ms for a connection (p95, smoke) | PASSED | http_req_blocked{kind:static} p(95)<50 | p(95)=0.0 ms (n=1512) |
| PERF-179 assets carry cache validators | PASSED | checks{perf:PERF-179} rate>0.99 | rate=100.00 % (84 pass / 0 fail) |
