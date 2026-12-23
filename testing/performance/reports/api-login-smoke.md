# api-login - profile `smoke`

Generated 2026-12-23T06:55:15.319Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 42.1 s | 361 | 8.58 | 0.00 % | 100.00 % | 112.4 ms | 193.1 ms | 266.9 ms | 3 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| login_badpw | 60 | 1.43 | 139.4 | 181.8 | 197.1 | 237.8 | 241.9 | 0.00 % | 56 |
| login_case | 60 | 1.43 | 146.8 | 217.6 | 251.4 | 662.9 | 1215.1 | 0.00 % | 149 |
| login_get | 60 | 1.43 | 5.3 | 8.6 | 11.5 | 34.9 | 63.3 | 0.00 % | 57 |
| login_missing | 60 | 1.43 | 5.7 | 8.7 | 9.8 | 23.2 | 23.5 | 0.00 % | 62 |
| login_ok | 60 | 1.43 | 140.3 | 184.5 | 195.0 | 597.0 | 801.7 | 0.00 % | 149 |
| login_unknown | 60 | 1.43 | 10.7 | 25.9 | 35.4 | 49.8 | 68.8 | 0.00 % | 56 |
| setup_register | 1 | 0.02 | 182.4 | 182.4 | 182.4 | 182.4 | 182.4 | 0.00 % | 56 |

## Catalog cases: 14 passed, 1 failed, 5 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-081 login p50 < 400 ms (smoke) | PASSED | http_req_duration{ep:login_ok} med<400 | med=140.3 ms (n=60) |
| PERF-082 login p95 < 800 ms (smoke) | PASSED | http_req_duration{ep:login_ok} p(95)<800 | p(95)=195.0 ms (n=60) |
| PERF-083 login p99 < 1500 ms (smoke) | PASSED | http_req_duration{ep:login_ok} p(99)<1500 | p(99)=597.0 ms (n=60) |
| PERF-084 correct login succeeds under load | PASSED | checks{perf:PERF-084} rate>0.99 | rate=100.00 % (60 pass / 0 fail) |
| PERF-085 wrong-password login p95 < 800 ms (smoke) | PASSED | http_req_duration{ep:login_badpw} p(95)<800 | p(95)=197.1 ms (n=60) |
| PERF-086 wrong password gives generic error under load | PASSED | checks{perf:PERF-086} rate>0.99 | rate=100.00 % (60 pass / 0 fail) |
| PERF-087 unknown-email login p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:login_unknown} p(95)<300 | p(95)=35.4 ms (n=60) |
| PERF-088 unknown e-mail gives the same generic error under load | PASSED | checks{perf:PERF-088} rate>0.99 | rate=100.00 % (60 pass / 0 fail) |
| PERF-089 missing-field login p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:login_missing} p(95)<150 | p(95)=9.8 ms (n=60) |
| PERF-090 missing-field login rejected under load | PASSED | checks{perf:PERF-090} rate>0.99 | rate=100.00 % (60 pass / 0 fail) |
| PERF-091 GET login.php returns 405 under load | PASSED | checks{perf:PERF-091} rate>0.99 | rate=100.00 % (60 pass / 0 fail) |
| PERF-092 login error rate < 1 % (smoke) | PASSED | http_req_failed{kind:auth} rate<0.01 | rate=0.00 % (0 failed of 361 requests) |
| PERF-093 login p95 < 2000 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-094 login p99 < 3000 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-095 login error rate < 1 % (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-096 successful logins >= 3 per second (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-097 login p95 < 2500 ms while holding 20 VUs (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-098 upper-case e-mail login p95 < 800 ms (smoke) | PASSED | http_req_duration{ep:login_case} p(95)<800 | p(95)=251.4 ms (n=60) |
| PERF-099 case-insensitive e-mail login works under load | PASSED | checks{perf:PERF-099} rate>0.99 | rate=100.00 % (60 pass / 0 fail) |
| PERF-100 wrong-password vs unknown-email p50 ratio <= 2 (timing side channel) | FAILED | med(http_req_duration{ep:login_badpw}) <= 2 x med(http_req_duration{ep:login_unknown}) | 139.4 ms vs 10.7 ms (ratio 12.99) |
