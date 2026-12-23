# api-connections - profile `load`

Generated 2026-12-23T07:21:26.624Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 124.6 s | 19033 | 152.78 | 15.07 % | 80.65 % | 25.9 ms | 1054.8 ms | 2439.2 ms | 20 | 2869 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| conn_after_idle | 103 | 0.83 | 23.2 | 1159.9 | 1375.7 | 1899.1 | 3130.4 | 16.50 % | 103 |
| conn_batch10 | 3940 | 31.63 | 34.4 | 957.2 | 1453.1 | 2609.7 | 3721.7 | 19.09 % | 0 |
| conn_batch30 | 4110 | 32.99 | 56.2 | 1346.5 | 1862.8 | 2791.3 | 3390.3 | 19.88 % | 0 |
| conn_close | 3940 | 31.63 | 17.8 | 106.3 | 290.8 | 1670.0 | 3425.0 | 17.01 % | 104 |
| conn_keepalive | 3940 | 31.63 | 16.4 | 62.8 | 93.9 | 168.5 | 463.5 | 15.56 % | 106 |
| conn_long_seq | 3000 | 24.08 | 22.1 | 104.8 | 147.4 | 241.7 | 1419.0 | 0.00 % | 121 |

## Catalog cases: 3 passed, 4 failed, 5 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-196 keep-alive connect time avg < 1 ms | PASSED | http_req_connecting{ep:conn_keepalive} avg<1 | avg=0.1 ms (n=3940) |
| PERF-197 Connection: close p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-198 keep-alive p50 <= 1.25x close p50 | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-199 10 parallel requests complete p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-200 30 parallel requests per client all succeed | FAILED | checks{perf:PERF-200} rate>0.99 | rate=76.64 % (105 pass / 32 fail) |
| PERF-201 150 sequential requests (> MaxKeepAliveRequests) succeed | PASSED | checks{perf:PERF-201} rate>0.99 | rate=100.00 % (20 pass / 0 fail) |
| PERF-202 request after keep-alive timeout succeeds | FAILED | checks{perf:PERF-202} rate>0.99 | rate=83.50 % (86 pass / 17 fail) |
| PERF-203 connection-test error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-204 error rate < 1 % with 20 VUs x 30 parallel (load) | FAILED | http_req_failed rate<0.01 | rate=15.07 % (2869 failed of 19033 requests) |
| PERF-205 10 parallel requests p95 < 3000 ms (load) | PASSED | batch_ms{size:10} p(95)<3000 | p(95)=1598.7 ms (n=394) |
| PERF-206 no 5xx / dropped connections in connection tests | FAILED | server_errors count<1 | count=2869 |
| PERF-207 keep-alive request blocked time p95 < 10 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
