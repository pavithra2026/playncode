# api-reset-password - profile `load`

Generated 2026-12-23T07:15:12.982Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 121.5 s | 5297 | 43.61 | 0.00 % | 100.00 % | 156.5 ms | 611.1 ms | 1221.1 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| reset_get | 756 | 6.22 | 11.1 | 52.7 | 107.1 | 297.5 | 934.2 | 0.00 % | 57 |
| reset_login | 756 | 6.22 | 213.8 | 522.7 | 689.5 | 1281.1 | 2103.0 | 0.00 % | 147 |
| reset_missing | 756 | 6.22 | 11.8 | 60.8 | 159.6 | 415.9 | 1861.0 | 0.00 % | 54 |
| reset_php | 756 | 6.22 | 224.9 | 604.1 | 869.1 | 1381.1 | 3344.7 | 0.00 % | 74 |
| reset_rewrite | 756 | 6.22 | 233.7 | 629.7 | 978.9 | 1473.8 | 3163.3 | 0.00 % | 74 |
| reset_short | 756 | 6.22 | 11.4 | 50.6 | 113.4 | 361.0 | 1191.4 | 0.00 % | 69 |
| reset_unknown | 756 | 6.22 | 207.1 | 501.1 | 674.8 | 1211.8 | 4966.1 | 0.00 % | 63 |
| setup_register | 5 | 0.04 | 174.2 | 203.3 | 204.8 | 206.1 | 206.4 | 0.00 % | 56 |

## Catalog cases: 7 passed, 0 failed, 9 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-121 reset p50 < 500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-122 reset p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-123 reset p99 < 1500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-124 /reset-password succeeds under load | PASSED | checks{perf:PERF-124} rate>0.99 | rate=100.00 % (756 pass / 0 fail) |
| PERF-125 reset_password.php succeeds under load | PASSED | checks{perf:PERF-125} rate>0.99 | rate=100.00 % (756 pass / 0 fail) |
| PERF-126 reset_password.php p95 < 1000 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-127 unknown-account reset p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-128 unknown-account reset rejected under load | PASSED | checks{perf:PERF-128} rate>0.99 | rate=100.00 % (756 pass / 0 fail) |
| PERF-129 short-password reset reject p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-130 missing-field reset reject p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-131 GET /reset-password returns 405 under load | PASSED | checks{perf:PERF-131} rate>0.99 | rate=100.00 % (756 pass / 0 fail) |
| PERF-132 reset error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-133 reset p95 < 2500 ms (load) | PASSED | http_req_duration{ep:reset_rewrite} p(95)<2500 | p(95)=978.9 ms (n=756) |
| PERF-134 reset error rate < 1 % (load) | PASSED | http_req_failed{kind:auth} rate<0.01 | rate=0.00 % (0 failed of 5297 requests) |
| PERF-135 login with the new password works under load | PASSED | checks{perf:PERF-135} rate>0.99 | rate=100.00 % (756 pass / 0 fail) |
| PERF-136 unknown-account reset p50 <= 3x short-password reject p50 | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
