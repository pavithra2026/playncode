# api-health - profile `load`

Generated 2026-12-23T07:04:57.755Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 120.6 s | 3092 | 25.65 | 0.00 % | 100.00 % | 21.1 ms | 51.6 ms | 81.8 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| health,level:10 | 650 | n/a | 20.9 | 41.2 | 52.6 | 755.5 | 1112.9 | n/a | n/a |
| health,level:20 | 1705 | n/a | 20.9 | 41.5 | 50.6 | 72.3 | 176.1 | n/a | n/a |
| health | 3092 | 25.65 | 21.1 | 41.6 | 51.6 | 81.8 | 1112.9 | 0.00 % | 120 |

## Catalog cases: 8 passed, 0 failed, 7 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-001 health p50 < 100 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-002 health p95 < 250 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-003 health p99 < 500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-004 health error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-005 health returns HTTP 200 + status ok in > 99 % of calls | PASSED | checks{perf:PERF-005} rate>0.99 | rate=100.00 % (3092 pass / 0 fail) |
| PERF-006 health DB counts stay 92/276/77 under load | PASSED | checks{perf:PERF-006} rate>0.99 | rate=100.00 % (3092 pass / 0 fail) |
| PERF-007 health throughput >= 2 req/s (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-008 health p95 < 500 ms at 20 VUs (load) | PASSED | http_req_duration{ep:health} p(95)<500 | p(95)=51.6 ms (n=3092) |
| PERF-009 health error rate < 1 % (load) | PASSED | http_req_failed{ep:health} rate<0.01 | rate=0.00 % (0 failed of 3092 requests) |
| PERF-010 health throughput >= 10 req/s (load) | PASSED | http_reqs{ep:health} rate>=10 | rate=25.646 |
| PERF-011 health TTFB p95 < 200 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-012 health TCP connect avg < 5 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-013 health response body < 2 KB | PASSED | resp_bytes{ep:health} max<2048 | max=120 (n=3092) |
| PERF-014 health p95 < 400 ms while holding 10 VUs (load) | PASSED | http_req_duration{ep:health,level:10} p(95)<400 | p(95)=52.6 ms (n=650) |
| PERF-015 health p95 < 500 ms while holding 20 VUs (load) | PASSED | http_req_duration{ep:health,level:20} p(95)<500 | p(95)=50.6 ms (n=1705) |
