# api-health - profile `smoke`

Generated 2026-12-23T06:53:05.572Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 40.0 s | 162 | 4.05 | 0.00 % | 100.00 % | 13.6 ms | 36.2 ms | 40.9 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| health | 162 | 4.05 | 13.6 | 29.8 | 36.2 | 40.9 | 50.1 | 0.00 % | 120 |

## Catalog cases: 10 passed, 0 failed, 5 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-001 health p50 < 100 ms (smoke) | PASSED | http_req_duration{ep:health} med<100 | med=13.6 ms (n=162) |
| PERF-002 health p95 < 250 ms (smoke) | PASSED | http_req_duration{ep:health} p(95)<250 | p(95)=36.2 ms (n=162) |
| PERF-003 health p99 < 500 ms (smoke) | PASSED | http_req_duration{ep:health} p(99)<500 | p(99)=40.9 ms (n=162) |
| PERF-004 health error rate < 1 % (smoke) | PASSED | http_req_failed{ep:health} rate<0.01 | rate=0.00 % (0 failed of 162 requests) |
| PERF-005 health returns HTTP 200 + status ok in > 99 % of calls | PASSED | checks{perf:PERF-005} rate>0.99 | rate=100.00 % (162 pass / 0 fail) |
| PERF-006 health DB counts stay 92/276/77 under load | PASSED | checks{perf:PERF-006} rate>0.99 | rate=100.00 % (162 pass / 0 fail) |
| PERF-007 health throughput >= 2 req/s (smoke) | PASSED | http_reqs{ep:health} rate>=2 | rate=4.048 |
| PERF-008 health p95 < 500 ms at 20 VUs (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-009 health error rate < 1 % (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-010 health throughput >= 10 req/s (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-011 health TTFB p95 < 200 ms (smoke) | PASSED | http_req_waiting{ep:health} p(95)<200 | p(95)=34.3 ms (n=162) |
| PERF-012 health TCP connect avg < 5 ms (smoke) | PASSED | http_req_connecting{ep:health} avg<5 | avg=0.0 ms (n=162) |
| PERF-013 health response body < 2 KB | PASSED | resp_bytes{ep:health} max<2048 | max=120 (n=162) |
| PERF-014 health p95 < 400 ms while holding 10 VUs (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-015 health p95 < 500 ms while holding 20 VUs (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
