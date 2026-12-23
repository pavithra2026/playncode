# api-login - profile `load`

Generated 2026-12-23T07:11:03.790Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 120.9 s | 6151 | 50.87 | 0.00 % | 100.00 % | 102.4 ms | 301.0 ms | 601.2 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| login_badpw | 1025 | 8.48 | 157.1 | 292.6 | 367.9 | 706.9 | 1304.4 | 0.00 % | 56 |
| login_case | 1025 | 8.48 | 161.8 | 293.8 | 370.1 | 717.8 | 1456.2 | 0.00 % | 149 |
| login_get | 1025 | 8.48 | 5.7 | 22.9 | 44.0 | 120.0 | 282.4 | 0.00 % | 57 |
| login_missing | 1025 | 8.48 | 6.1 | 23.4 | 43.3 | 122.3 | 721.6 | 0.00 % | 62 |
| login_ok,level:20 | 510 | n/a | 188.4 | 353.9 | 433.7 | 775.7 | 1040.2 | n/a | n/a |
| login_ok | 1025 | 8.48 | 160.5 | 305.6 | 400.2 | 748.0 | 1040.2 | 0.00 % | 149 |
| login_unknown | 1025 | 8.48 | 15.6 | 56.9 | 98.2 | 226.0 | 1334.9 | 0.00 % | 56 |
| setup_register | 1 | 0.01 | 196.1 | 196.1 | 196.1 | 196.1 | 196.1 | 0.00 % | 56 |

## Catalog cases: 11 passed, 0 failed, 9 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-081 login p50 < 400 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-082 login p95 < 800 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-083 login p99 < 1500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-084 correct login succeeds under load | PASSED | checks{perf:PERF-084} rate>0.99 | rate=100.00 % (1025 pass / 0 fail) |
| PERF-085 wrong-password login p95 < 800 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-086 wrong password gives generic error under load | PASSED | checks{perf:PERF-086} rate>0.99 | rate=100.00 % (1025 pass / 0 fail) |
| PERF-087 unknown-email login p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-088 unknown e-mail gives the same generic error under load | PASSED | checks{perf:PERF-088} rate>0.99 | rate=100.00 % (1025 pass / 0 fail) |
| PERF-089 missing-field login p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-090 missing-field login rejected under load | PASSED | checks{perf:PERF-090} rate>0.99 | rate=100.00 % (1025 pass / 0 fail) |
| PERF-091 GET login.php returns 405 under load | PASSED | checks{perf:PERF-091} rate>0.99 | rate=100.00 % (1025 pass / 0 fail) |
| PERF-092 login error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-093 login p95 < 2000 ms (load) | PASSED | http_req_duration{ep:login_ok} p(95)<2000 | p(95)=400.2 ms (n=1025) |
| PERF-094 login p99 < 3000 ms (load) | PASSED | http_req_duration{ep:login_ok} p(99)<3000 | p(99)=748.0 ms (n=1025) |
| PERF-095 login error rate < 1 % (load) | PASSED | http_req_failed{kind:auth} rate<0.01 | rate=0.00 % (0 failed of 6151 requests) |
| PERF-096 successful logins >= 3 per second (load) | PASSED | http_reqs{ep:login_ok} rate>=3 | rate=8.478 |
| PERF-097 login p95 < 2500 ms while holding 20 VUs (load) | PASSED | http_req_duration{ep:login_ok,level:20} p(95)<2500 | p(95)=433.7 ms (n=510) |
| PERF-098 upper-case e-mail login p95 < 800 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-099 case-insensitive e-mail login works under load | PASSED | checks{perf:PERF-099} rate>0.99 | rate=100.00 % (1025 pass / 0 fail) |
| PERF-100 wrong-password vs unknown-email p50 ratio <= 2 (timing side channel) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
