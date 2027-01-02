# api-reset-password - profile `load`

Generated 2027-01-02T09:10:50.515Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 120.6 s | 14922 | 123.74 | 0.00 % | 100.00 % | 2.4 ms | 59.1 ms | 66.2 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| reset_get | 2131 | 17.67 | 2.1 | 2.6 | 2.9 | 3.7 | 32.4 | 0.00 % | 57 |
| reset_login | 2131 | 17.67 | 57.8 | 65.1 | 67.3 | 70.5 | 95.0 | 0.00 % | 148 |
| reset_missing | 2131 | 17.67 | 2.2 | 2.6 | 2.9 | 3.4 | 12.6 | 0.00 % | 54 |
| reset_php | 2131 | 17.67 | 2.1 | 2.7 | 2.9 | 3.3 | 8.7 | 0.00 % | 78 |
| reset_rewrite | 2131 | 17.67 | 2.7 | 3.2 | 3.5 | 4.8 | 12.3 | 0.00 % | 78 |
| reset_short | 2131 | 17.67 | 2.2 | 2.7 | 3.0 | 3.6 | 10.1 | 0.00 % | 69 |
| reset_unknown | 2131 | 17.67 | 2.4 | 2.9 | 3.2 | 4.2 | 17.3 | 0.00 % | 78 |
| setup_register | 5 | 0.04 | 65.2 | 73.5 | 76.2 | 78.3 | 78.9 | 0.00 % | 56 |

## Catalog cases: 7 passed, 0 failed, 9 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-121 reset p50 < 500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-122 reset p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-123 reset p99 < 1500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-124 /reset-password without a code is refused under load | PASSED | checks{perf:PERF-124} rate>0.99 | rate=100.00 % (2131 pass / 0 fail) |
| PERF-125 reset_password.php without a code is refused under load | PASSED | checks{perf:PERF-125} rate>0.99 | rate=100.00 % (2131 pass / 0 fail) |
| PERF-126 reset_password.php p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-127 unknown-account reset p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-128 unknown-account reset rejected under load | PASSED | checks{perf:PERF-128} rate>0.99 | rate=100.00 % (2131 pass / 0 fail) |
| PERF-129 short-password reset reject p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-130 missing-field reset reject p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-131 GET /reset-password returns 405 under load | PASSED | checks{perf:PERF-131} rate>0.99 | rate=100.00 % (2131 pass / 0 fail) |
| PERF-132 reset error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-133 reset p95 < 2500 ms (load) | PASSED | http_req_duration{ep:reset_rewrite} p(95)<2500 | p(95)=3.5 ms (n=2131) |
| PERF-134 reset error rate < 1 % (load) | PASSED | http_req_failed{kind:auth} rate<0.01 | rate=0.00 % (0 failed of 14922 requests) |
| PERF-135 login still works after a refused reset under load | PASSED | checks{perf:PERF-135} rate>0.99 | rate=100.00 % (2131 pass / 0 fail) |
| PERF-136 unknown-account reset p50 <= 3x short-password reject p50 | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
