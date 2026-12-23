# api-reset-password - profile `smoke`

Generated 2026-12-23T06:58:51.157Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 40.8 s | 460 | 11.29 | 0.00 % | 100.00 % | 115.7 ms | 197.2 ms | 227.8 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| reset_get | 65 | 1.59 | 7.7 | 13.3 | 16.6 | 29.6 | 36.3 | 0.00 % | 57 |
| reset_login | 65 | 1.59 | 141.4 | 194.2 | 211.2 | 218.1 | 227.5 | 0.00 % | 147 |
| reset_missing | 65 | 1.59 | 7.6 | 14.3 | 17.6 | 46.5 | 68.2 | 0.00 % | 54 |
| reset_php | 65 | 1.59 | 138.0 | 195.7 | 209.3 | 230.5 | 255.8 | 0.00 % | 74 |
| reset_rewrite | 65 | 1.59 | 147.9 | 185.4 | 198.6 | 279.1 | 298.6 | 0.00 % | 74 |
| reset_short | 65 | 1.59 | 7.4 | 13.1 | 15.6 | 44.2 | 47.4 | 0.00 % | 69 |
| reset_unknown | 65 | 1.59 | 138.3 | 189.1 | 202.2 | 221.5 | 241.2 | 0.00 % | 63 |
| setup_register | 5 | 0.12 | 120.6 | 133.8 | 134.6 | 135.2 | 135.4 | 0.00 % | 56 |

## Catalog cases: 13 passed, 1 failed, 2 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-121 reset p50 < 500 ms (smoke) | PASSED | http_req_duration{ep:reset_rewrite} med<500 | med=147.9 ms (n=65) |
| PERF-122 reset p95 < 1000 ms (smoke) | PASSED | http_req_duration{ep:reset_rewrite} p(95)<1000 | p(95)=198.6 ms (n=65) |
| PERF-123 reset p99 < 1500 ms (smoke) | PASSED | http_req_duration{ep:reset_rewrite} p(99)<1500 | p(99)=279.1 ms (n=65) |
| PERF-124 /reset-password succeeds under load | PASSED | checks{perf:PERF-124} rate>0.99 | rate=100.00 % (65 pass / 0 fail) |
| PERF-125 reset_password.php succeeds under load | PASSED | checks{perf:PERF-125} rate>0.99 | rate=100.00 % (65 pass / 0 fail) |
| PERF-126 reset_password.php p95 < 1000 ms (smoke) | PASSED | http_req_duration{ep:reset_php} p(95)<1000 | p(95)=209.3 ms (n=65) |
| PERF-127 unknown-account reset p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:reset_unknown} p(95)<300 | p(95)=202.2 ms (n=65) |
| PERF-128 unknown-account reset rejected under load | PASSED | checks{perf:PERF-128} rate>0.99 | rate=100.00 % (65 pass / 0 fail) |
| PERF-129 short-password reset reject p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:reset_short} p(95)<150 | p(95)=15.6 ms (n=65) |
| PERF-130 missing-field reset reject p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:reset_missing} p(95)<150 | p(95)=17.6 ms (n=65) |
| PERF-131 GET /reset-password returns 405 under load | PASSED | checks{perf:PERF-131} rate>0.99 | rate=100.00 % (65 pass / 0 fail) |
| PERF-132 reset error rate < 1 % (smoke) | PASSED | http_req_failed{kind:auth} rate<0.01 | rate=0.00 % (0 failed of 460 requests) |
| PERF-133 reset p95 < 2500 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-134 reset error rate < 1 % (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-135 login with the new password works under load | PASSED | checks{perf:PERF-135} rate>0.99 | rate=100.00 % (65 pass / 0 fail) |
| PERF-136 unknown-account reset p50 <= 3x short-password reject p50 | FAILED | med(http_req_duration{ep:reset_unknown}) <= 3 x med(http_req_duration{ep:reset_short}) | 138.3 ms vs 7.4 ms (ratio 18.69) |
