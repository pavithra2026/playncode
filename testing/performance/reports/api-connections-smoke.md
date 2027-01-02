# api-connections - profile `smoke`

Generated 2027-01-02T09:15:15.428Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 46.2 s | 2172 | 46.98 | 0.00 % | 100.00 % | 3.0 ms | 19.3 ms | 26.4 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| conn_after_idle | 12 | 0.26 | 4.1 | 6.9 | 13.5 | 19.8 | 21.3 | 0.00 % | 108 |
| conn_batch10 | 420 | 9.08 | 7.7 | 11.2 | 12.1 | 14.8 | 28.6 | 0.00 % | 0 |
| conn_batch30 | 450 | 9.73 | 14.0 | 22.7 | 25.6 | 29.2 | 32.6 | 0.00 % | 0 |
| conn_close | 420 | 9.08 | 2.7 | 3.3 | 3.7 | 6.1 | 30.6 | 0.00 % | 108 |
| conn_keepalive | 420 | 9.08 | 2.6 | 3.5 | 4.0 | 4.3 | 5.0 | 0.00 % | 108 |
| conn_long_seq | 450 | 9.73 | 2.5 | 3.0 | 3.2 | 3.9 | 9.2 | 0.00 % | 108 |

## Catalog cases: 10 passed, 0 failed, 2 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-196 keep-alive connect time avg < 1 ms | PASSED | http_req_connecting{ep:conn_keepalive} avg<1 | avg=0.0 ms (n=420) |
| PERF-197 Connection: close p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:conn_close} p(95)<300 | p(95)=3.7 ms (n=420) |
| PERF-198 keep-alive p50 <= 1.25x close p50 | PASSED | med(http_req_duration{ep:conn_keepalive}) <= 1.25 x med(http_req_duration{ep:conn_close}) | 2.6 ms vs 2.7 ms (ratio 0.97) |
| PERF-199 10 parallel requests complete p95 < 1000 ms (smoke) | PASSED | batch_ms{size:10} p(95)<1000 | p(95)=15.0 ms (n=42) |
| PERF-200 30 parallel requests per client all succeed | PASSED | checks{perf:PERF-200} rate>0.99 | rate=100.00 % (15 pass / 0 fail) |
| PERF-201 150 sequential requests (> MaxKeepAliveRequests) succeed | PASSED | checks{perf:PERF-201} rate>0.99 | rate=100.00 % (3 pass / 0 fail) |
| PERF-202 request after keep-alive timeout succeeds | PASSED | checks{perf:PERF-202} rate>0.99 | rate=100.00 % (12 pass / 0 fail) |
| PERF-203 connection-test error rate < 1 % (smoke) | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 2172 requests) |
| PERF-204 error rate < 1 % with 20 VUs x 30 parallel (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-205 10 parallel requests p95 < 3000 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-206 no 5xx / dropped connections in connection tests | PASSED | server_errors count<1 | count=0 |
| PERF-207 keep-alive request blocked time p95 < 10 ms (smoke) | PASSED | http_req_blocked{ep:conn_keepalive} p(95)<10 | p(95)=0.0 ms (n=420) |
