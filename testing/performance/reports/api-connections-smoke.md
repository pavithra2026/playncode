# api-connections - profile `smoke`

Generated 2026-12-23T06:52:24.559Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 44.1 s | 1779 | 40.38 | 0.00 % | 100.00 % | 14.8 ms | 40.3 ms | 107.6 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| conn_after_idle | 9 | 0.20 | 14.1 | 20.6 | 26.7 | 31.5 | 32.8 | 0.00 % | 120 |
| conn_batch10 | 320 | 7.26 | 17.1 | 31.7 | 37.5 | 45.1 | 46.3 | 0.00 % | 0 |
| conn_batch30 | 360 | 8.17 | 26.4 | 60.3 | 106.8 | 283.4 | 299.1 | 0.00 % | 0 |
| conn_close | 320 | 7.26 | 13.2 | 23.9 | 31.3 | 36.8 | 51.1 | 0.00 % | 120 |
| conn_keepalive | 320 | 7.26 | 12.7 | 23.3 | 29.5 | 41.0 | 55.3 | 0.00 % | 120 |
| conn_long_seq | 450 | 10.21 | 13.5 | 24.8 | 31.0 | 39.0 | 65.7 | 0.00 % | 120 |

## Catalog cases: 10 passed, 0 failed, 2 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-196 keep-alive connect time avg < 1 ms | PASSED | http_req_connecting{ep:conn_keepalive} avg<1 | avg=0.0 ms (n=320) |
| PERF-197 Connection: close p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:conn_close} p(95)<300 | p(95)=31.3 ms (n=320) |
| PERF-198 keep-alive p50 <= 1.25x close p50 | PASSED | med(http_req_duration{ep:conn_keepalive}) <= 1.25 x med(http_req_duration{ep:conn_close}) | 12.7 ms vs 13.2 ms (ratio 0.97) |
| PERF-199 10 parallel requests complete p95 < 1000 ms (smoke) | PASSED | batch_ms{size:10} p(95)<1000 | p(95)=58.0 ms (n=32) |
| PERF-200 30 parallel requests per client all succeed | PASSED | checks{perf:PERF-200} rate>0.99 | rate=100.00 % (12 pass / 0 fail) |
| PERF-201 150 sequential requests (> MaxKeepAliveRequests) succeed | PASSED | checks{perf:PERF-201} rate>0.99 | rate=100.00 % (3 pass / 0 fail) |
| PERF-202 request after keep-alive timeout succeeds | PASSED | checks{perf:PERF-202} rate>0.99 | rate=100.00 % (9 pass / 0 fail) |
| PERF-203 connection-test error rate < 1 % (smoke) | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 1779 requests) |
| PERF-204 error rate < 1 % with 20 VUs x 30 parallel (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-205 10 parallel requests p95 < 3000 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-206 no 5xx / dropped connections in connection tests | PASSED | server_errors count<1 | count=0 |
| PERF-207 keep-alive request blocked time p95 < 10 ms (smoke) | PASSED | http_req_blocked{ep:conn_keepalive} p(95)<10 | p(95)=0.0 ms (n=320) |
