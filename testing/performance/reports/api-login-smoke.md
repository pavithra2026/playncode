# api-login - profile `smoke`

Generated 2027-01-02T09:18:01.580Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 40.6 s | 457 | 11.25 | 0.00 % | 100.00 % | 55.6 ms | 65.1 ms | 68.1 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| login_badpw | 76 | 1.87 | 56.0 | 59.5 | 59.7 | 60.3 | 60.8 | 0.00 % | 56 |
| login_case | 76 | 1.87 | 56.8 | 65.8 | 67.4 | 69.0 | 70.3 | 0.00 % | 150 |
| login_get | 76 | 1.87 | 1.5 | 2.1 | 2.2 | 2.6 | 2.9 | 0.00 % | 57 |
| login_missing | 76 | 1.87 | 2.1 | 2.5 | 2.5 | 2.6 | 2.8 | 0.00 % | 62 |
| login_ok | 76 | 1.87 | 58.9 | 65.9 | 67.6 | 69.2 | 70.8 | 0.00 % | 150 |
| login_unknown | 76 | 1.87 | 55.8 | 59.4 | 61.2 | 62.3 | 65.1 | 0.00 % | 56 |
| setup_register | 1 | 0.02 | 65.2 | 65.2 | 65.2 | 65.2 | 65.2 | 0.00 % | 56 |

## Catalog cases: 15 passed, 0 failed, 5 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-081 login p50 < 400 ms (smoke) | PASSED | http_req_duration{ep:login_ok} med<400 | med=58.9 ms (n=76) |
| PERF-082 login p95 < 800 ms (smoke) | PASSED | http_req_duration{ep:login_ok} p(95)<800 | p(95)=67.6 ms (n=76) |
| PERF-083 login p99 < 1500 ms (smoke) | PASSED | http_req_duration{ep:login_ok} p(99)<1500 | p(99)=69.2 ms (n=76) |
| PERF-084 correct login succeeds under load | PASSED | checks{perf:PERF-084} rate>0.99 | rate=100.00 % (76 pass / 0 fail) |
| PERF-085 wrong-password login p95 < 800 ms (smoke) | PASSED | http_req_duration{ep:login_badpw} p(95)<800 | p(95)=59.7 ms (n=76) |
| PERF-086 wrong password gives generic error under load | PASSED | checks{perf:PERF-086} rate>0.99 | rate=100.00 % (76 pass / 0 fail) |
| PERF-087 unknown-email login p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:login_unknown} p(95)<300 | p(95)=61.2 ms (n=76) |
| PERF-088 unknown e-mail gives the same generic error under load | PASSED | checks{perf:PERF-088} rate>0.99 | rate=100.00 % (76 pass / 0 fail) |
| PERF-089 missing-field login p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:login_missing} p(95)<150 | p(95)=2.5 ms (n=76) |
| PERF-090 missing-field login rejected under load | PASSED | checks{perf:PERF-090} rate>0.99 | rate=100.00 % (76 pass / 0 fail) |
| PERF-091 GET login.php returns 405 under load | PASSED | checks{perf:PERF-091} rate>0.99 | rate=100.00 % (76 pass / 0 fail) |
| PERF-092 login error rate < 1 % (smoke) | PASSED | http_req_failed{kind:auth} rate<0.01 | rate=0.00 % (0 failed of 457 requests) |
| PERF-093 login p95 < 2000 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-094 login p99 < 3000 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-095 login error rate < 1 % (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-096 successful logins >= 3 per second (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-097 login p95 < 2500 ms while holding 20 VUs (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-098 upper-case e-mail login p95 < 800 ms (smoke) | PASSED | http_req_duration{ep:login_case} p(95)<800 | p(95)=67.4 ms (n=76) |
| PERF-099 case-insensitive e-mail login works under load | PASSED | checks{perf:PERF-099} rate>0.99 | rate=100.00 % (76 pass / 0 fail) |
| PERF-100 wrong-password vs unknown-email p50 ratio <= 2 (timing side channel) | PASSED | med(http_req_duration{ep:login_badpw}) <= 2 x med(http_req_duration{ep:login_unknown}) | 56.0 ms vs 55.8 ms (ratio 1.00) |
