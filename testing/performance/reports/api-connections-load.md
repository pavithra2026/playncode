# api-connections - profile `load`

Generated 2027-01-02T08:54:36.959Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 125.3 s | 21508 | 171.69 | 0.00 % | 100.00 % | 3.8 ms | 1087.2 ms | 2583.2 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| conn_after_idle | 118 | 0.94 | 469.2 | 1831.6 | 2117.1 | 2980.5 | 4120.5 | 0.00 % | 108 |
| conn_batch10 | 4540 | 36.24 | 6.0 | 917.6 | 1414.7 | 2703.3 | 4224.8 | 0.00 % | 0 |
| conn_batch30 | 4770 | 38.08 | 20.4 | 1228.3 | 2008.6 | 3630.1 | 4338.2 | 0.00 % | 0 |
| conn_close | 4540 | 36.24 | 2.7 | 191.4 | 632.1 | 1724.8 | 4191.9 | 0.00 % | 108 |
| conn_keepalive | 4540 | 36.24 | 2.4 | 3.5 | 4.0 | 5.8 | 1543.5 | 0.00 % | 108 |
| conn_long_seq | 3000 | 23.95 | 2.2 | 3.1 | 3.5 | 6.2 | 1888.2 | 0.00 % | 108 |

## Catalog cases: 7 passed, 0 failed, 5 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-196 keep-alive connect time avg < 1 ms | PASSED | http_req_connecting{ep:conn_keepalive} avg<1 | avg=0.0 ms (n=4540) |
| PERF-197 Connection: close p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-198 keep-alive p50 <= 1.25x close p50 | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-199 10 parallel requests complete p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-200 30 parallel requests per client all succeed | PASSED | checks{perf:PERF-200} rate>0.99 | rate=100.00 % (159 pass / 0 fail) |
| PERF-201 150 sequential requests (> MaxKeepAliveRequests) succeed | PASSED | checks{perf:PERF-201} rate>0.99 | rate=100.00 % (20 pass / 0 fail) |
| PERF-202 request after keep-alive timeout succeeds | PASSED | checks{perf:PERF-202} rate>0.99 | rate=100.00 % (118 pass / 0 fail) |
| PERF-203 connection-test error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-204 error rate < 1 % with 20 VUs x 30 parallel (load) | PASSED | http_req_failed rate<0.01 | rate=0.00 % (0 failed of 21508 requests) |
| PERF-205 10 parallel requests p95 < 3000 ms (load) | PASSED | batch_ms{size:10} p(95)<3000 | p(95)=1513.3 ms (n=454) |
| PERF-206 no 5xx / dropped connections in connection tests | PASSED | server_errors count<1 | count=0 |
| PERF-207 keep-alive request blocked time p95 < 10 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
