# api-reset-password - profile `smoke`

Generated 2027-01-02T09:21:28.831Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 40.5 s | 740 | 18.27 | 0.00 % | 100.00 % | 2.5 ms | 62.9 ms | 69.0 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| reset_get | 105 | 2.59 | 2.0 | 2.5 | 2.7 | 2.9 | 3.6 | 0.00 % | 57 |
| reset_login | 105 | 2.59 | 57.5 | 65.0 | 85.3 | 1757.2 | 1823.3 | 0.00 % | 148 |
| reset_missing | 105 | 2.59 | 2.1 | 2.5 | 3.0 | 3.4 | 3.5 | 0.00 % | 54 |
| reset_php | 105 | 2.59 | 2.6 | 3.0 | 3.1 | 3.5 | 6.5 | 0.00 % | 78 |
| reset_rewrite | 105 | 2.59 | 3.1 | 3.6 | 3.7 | 3.8 | 3.8 | 0.00 % | 78 |
| reset_short | 105 | 2.59 | 2.2 | 2.6 | 2.9 | 3.2 | 3.4 | 0.00 % | 69 |
| reset_unknown | 105 | 2.59 | 2.5 | 2.9 | 3.1 | 3.5 | 3.7 | 0.00 % | 78 |
| setup_register | 5 | 0.12 | 64.6 | 65.5 | 65.7 | 65.9 | 66.0 | 0.00 % | 56 |

## Catalog cases: 14 passed, 0 failed, 2 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-121 reset p50 < 500 ms (smoke) | PASSED | http_req_duration{ep:reset_rewrite} med<500 | med=3.1 ms (n=105) |
| PERF-122 reset p95 < 1000 ms (smoke) | PASSED | http_req_duration{ep:reset_rewrite} p(95)<1000 | p(95)=3.7 ms (n=105) |
| PERF-123 reset p99 < 1500 ms (smoke) | PASSED | http_req_duration{ep:reset_rewrite} p(99)<1500 | p(99)=3.8 ms (n=105) |
| PERF-124 /reset-password without a code is refused under load | PASSED | checks{perf:PERF-124} rate>0.99 | rate=100.00 % (105 pass / 0 fail) |
| PERF-125 reset_password.php without a code is refused under load | PASSED | checks{perf:PERF-125} rate>0.99 | rate=100.00 % (105 pass / 0 fail) |
| PERF-126 reset_password.php p95 < 1000 ms (smoke) | PASSED | http_req_duration{ep:reset_php} p(95)<1000 | p(95)=3.1 ms (n=105) |
| PERF-127 unknown-account reset p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:reset_unknown} p(95)<300 | p(95)=3.1 ms (n=105) |
| PERF-128 unknown-account reset rejected under load | PASSED | checks{perf:PERF-128} rate>0.99 | rate=100.00 % (105 pass / 0 fail) |
| PERF-129 short-password reset reject p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:reset_short} p(95)<150 | p(95)=2.9 ms (n=105) |
| PERF-130 missing-field reset reject p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:reset_missing} p(95)<150 | p(95)=3.0 ms (n=105) |
| PERF-131 GET /reset-password returns 405 under load | PASSED | checks{perf:PERF-131} rate>0.99 | rate=100.00 % (105 pass / 0 fail) |
| PERF-132 reset error rate < 1 % (smoke) | PASSED | http_req_failed{kind:auth} rate<0.01 | rate=0.00 % (0 failed of 740 requests) |
| PERF-133 reset p95 < 2500 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-134 reset error rate < 1 % (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-135 login still works after a refused reset under load | PASSED | checks{perf:PERF-135} rate>0.99 | rate=100.00 % (105 pass / 0 fail) |
| PERF-136 unknown-account reset p50 <= 3x short-password reject p50 | PASSED | med(http_req_duration{ep:reset_unknown}) <= 3 x med(http_req_duration{ep:reset_short}) | 2.5 ms vs 2.2 ms (ratio 1.17) |
