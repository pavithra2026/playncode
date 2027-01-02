# api-health - profile `load`

Generated 2027-01-02T08:56:37.769Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 120.1 s | 3266 | 27.20 | 0.00 % | 100.00 % | 3.3 ms | 4.1 ms | 4.7 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| health,level:10 | 694 | n/a | 3.4 | 4.0 | 4.1 | 4.7 | 23.6 | n/a | n/a |
| health,level:20 | 1791 | n/a | 3.2 | 3.9 | 4.0 | 4.4 | 25.3 | n/a | n/a |
| health | 3266 | 27.20 | 3.3 | 3.9 | 4.1 | 4.7 | 28.2 | 0.00 % | 108 |

## Catalog cases: 8 passed, 0 failed, 7 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-001 health p50 < 100 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-002 health p95 < 250 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-003 health p99 < 500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-004 health error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-005 health returns HTTP 200 + status ok in > 99 % of calls | PASSED | checks{perf:PERF-005} rate>0.99 | rate=100.00 % (3266 pass / 0 fail) |
| PERF-006 health DB counts stay 92/276/77 under load | PASSED | checks{perf:PERF-006} rate>0.99 | rate=100.00 % (3266 pass / 0 fail) |
| PERF-007 health throughput >= 2 req/s (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-008 health p95 < 500 ms at 20 VUs (load) | PASSED | http_req_duration{ep:health} p(95)<500 | p(95)=4.1 ms (n=3266) |
| PERF-009 health error rate < 1 % (load) | PASSED | http_req_failed{ep:health} rate<0.01 | rate=0.00 % (0 failed of 3266 requests) |
| PERF-010 health throughput >= 10 req/s (load) | PASSED | http_reqs{ep:health} rate>=10 | rate=27.203 |
| PERF-011 health TTFB p95 < 200 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-012 health TCP connect avg < 5 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-013 health response body < 2 KB | PASSED | resp_bytes{ep:health} max<2048 | max=108 (n=3266) |
| PERF-014 health p95 < 400 ms while holding 10 VUs (load) | PASSED | http_req_duration{ep:health,level:10} p(95)<400 | p(95)=4.1 ms (n=694) |
| PERF-015 health p95 < 500 ms while holding 20 VUs (load) | PASSED | http_req_duration{ep:health,level:20} p(95)<500 | p(95)=4.0 ms (n=1791) |
