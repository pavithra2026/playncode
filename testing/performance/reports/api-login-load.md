# api-login - profile `load`

Generated 2027-01-02T09:02:44.156Z by k6 handleSummary. API http://localhost:8090/playncode_api, website http://localhost:4174.
Profile: Light expected-traffic load: steps 10 then 20 virtual users, 2 min in total.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 120.5 s | 8131 | 67.46 | 0.00 % | 100.00 % | 56.6 ms | 99.2 ms | 110.1 ms | 20 | 0 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| login_badpw | 1355 | 11.24 | 60.2 | 97.7 | 99.9 | 116.3 | 750.0 | 0.00 % | 56 |
| login_case | 1355 | 11.24 | 61.5 | 98.9 | 101.5 | 116.8 | 775.7 | 0.00 % | 150 |
| login_get | 1355 | 11.24 | 2.1 | 3.2 | 3.5 | 8.0 | 21.2 | 0.00 % | 57 |
| login_missing | 1355 | 11.24 | 2.3 | 3.4 | 3.8 | 8.1 | 38.1 | 0.00 % | 62 |
| login_ok,level:20 | 727 | n/a | 92.3 | 99.6 | 101.4 | 109.3 | 121.5 | n/a | n/a |
| login_ok | 1355 | 11.24 | 61.8 | 98.4 | 101.1 | 566.2 | 826.5 | 0.00 % | 150 |
| login_unknown | 1355 | 11.24 | 60.4 | 98.1 | 100.0 | 115.5 | 768.3 | 0.00 % | 56 |
| setup_register | 1 | 0.01 | 49.2 | 49.2 | 49.2 | 49.2 | 49.2 | 0.00 % | 56 |

## Catalog cases: 11 passed, 0 failed, 9 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-081 login p50 < 400 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-082 login p95 < 800 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-083 login p99 < 1500 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-084 correct login succeeds under load | PASSED | checks{perf:PERF-084} rate>0.99 | rate=100.00 % (1355 pass / 0 fail) |
| PERF-085 wrong-password login p95 < 800 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-086 wrong password gives generic error under load | PASSED | checks{perf:PERF-086} rate>0.99 | rate=100.00 % (1355 pass / 0 fail) |
| PERF-087 unknown-email login p95 < 300 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-088 unknown e-mail gives the same generic error under load | PASSED | checks{perf:PERF-088} rate>0.99 | rate=100.00 % (1355 pass / 0 fail) |
| PERF-089 missing-field login p95 < 150 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-090 missing-field login rejected under load | PASSED | checks{perf:PERF-090} rate>0.99 | rate=100.00 % (1355 pass / 0 fail) |
| PERF-091 GET login.php returns 405 under load | PASSED | checks{perf:PERF-091} rate>0.99 | rate=100.00 % (1355 pass / 0 fail) |
| PERF-092 login error rate < 1 % (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-093 login p95 < 2000 ms (load) | PASSED | http_req_duration{ep:login_ok} p(95)<2000 | p(95)=101.1 ms (n=1355) |
| PERF-094 login p99 < 3000 ms (load) | PASSED | http_req_duration{ep:login_ok} p(99)<3000 | p(99)=566.2 ms (n=1355) |
| PERF-095 login error rate < 1 % (load) | PASSED | http_req_failed{kind:auth} rate<0.01 | rate=0.00 % (0 failed of 8131 requests) |
| PERF-096 successful logins >= 3 per second (load) | PASSED | http_reqs{ep:login_ok} rate>=3 | rate=11.242 |
| PERF-097 login p95 < 2500 ms while holding 20 VUs (load) | PASSED | http_req_duration{ep:login_ok,level:20} p(95)<2500 | p(95)=101.4 ms (n=727) |
| PERF-098 upper-case e-mail login p95 < 800 ms (smoke) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
| PERF-099 case-insensitive e-mail login works under load | PASSED | checks{perf:PERF-099} rate>0.99 | rate=100.00 % (1355 pass / 0 fail) |
| PERF-100 wrong-password vs unknown-email p50 ratio <= 2 (timing side channel) | SKIPPED | not evaluated in profile 'load' (runs in: smoke) | not evaluated in profile 'load' (runs in: smoke) |
