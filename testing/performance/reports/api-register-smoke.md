# api-register - profile `smoke`

Generated 2026-12-23T06:58:09.641Z by k6 handleSummary. API http://localhost:8080/playncode_api, website http://localhost:4174.
Profile: Sanity check: 1-3 virtual users for 40 s. Proves every script and endpoint works and gives baseline latencies. Default profile; safe to run anywhere.

| Duration | Requests | Req/s | Error rate | Checks | p50 | p95 | p99 | Max VUs | 5xx/conn errors |
|---|---|---|---|---|---|---|---|---|---|
| 41.0 s | 709 | 17.29 | 9.59 % | 97.35 % | 8.4 ms | 203.3 ms | 293.8 ms | 3 | 68 |

## Per endpoint

| Endpoint (ep tag) | Requests | Req/s | p50 ms | p90 ms | p95 ms | p99 ms | Max ms | Error rate | Avg body bytes |
|---|---|---|---|---|---|---|---|---|---|
| register_bad_email | 78 | 1.90 | 5.5 | 10.1 | 12.4 | 16.5 | 20.0 | 0.00 % | 65 |
| register_dup | 78 | 1.90 | 9.5 | 18.4 | 26.9 | 64.6 | 166.7 | 0.00 % | 72 |
| register_get | 78 | 1.90 | 5.3 | 11.5 | 13.6 | 16.3 | 22.7 | 0.00 % | 57 |
| register_json | 78 | 1.90 | 148.1 | 191.3 | 227.1 | 238.3 | 246.9 | 0.00 % | 56 |
| register_long_name | 78 | 1.90 | 5.6 | 8.4 | 9.3 | 10.0 | 10.8 | 0.00 % | 47 |
| register_missing | 78 | 1.90 | 5.4 | 8.4 | 9.7 | 18.0 | 26.2 | 0.00 % | 54 |
| register_race | 85 | 2.07 | 162.9 | 281.8 | 323.6 | 383.6 | 446.4 | 80.00 % | 90 |
| register_short_pw | 78 | 1.90 | 5.5 | 8.8 | 11.2 | 14.6 | 15.2 | 0.00 % | 69 |
| register | 78 | 1.90 | 146.7 | 195.4 | 205.4 | 233.0 | 238.5 | 0.00 % | 56 |

## Catalog cases: 12 passed, 4 failed, 4 skipped

| Case | Result | Criterion | Actual |
|---|---|---|---|
| PERF-101 registration p50 < 500 ms (smoke) | PASSED | http_req_duration{ep:register} med<500 | med=146.7 ms (n=78) |
| PERF-102 registration p95 < 1000 ms (smoke) | PASSED | http_req_duration{ep:register} p(95)<1000 | p(95)=205.4 ms (n=78) |
| PERF-103 registration p99 < 1500 ms (smoke) | PASSED | http_req_duration{ep:register} p(99)<1500 | p(99)=233.0 ms (n=78) |
| PERF-104 new registrations succeed under load | PASSED | checks{perf:PERF-104} rate>0.99 | rate=100.00 % (78 pass / 0 fail) |
| PERF-105 duplicate-email reject p95 < 300 ms (smoke) | PASSED | http_req_duration{ep:register_dup} p(95)<300 | p(95)=26.9 ms (n=78) |
| PERF-106 duplicate e-mail rejected under load | PASSED | checks{perf:PERF-106} rate>0.99 | rate=100.00 % (78 pass / 0 fail) |
| PERF-107 invalid-email reject p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:register_bad_email} p(95)<150 | p(95)=12.4 ms (n=78) |
| PERF-108 short-password reject p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:register_short_pw} p(95)<150 | p(95)=11.2 ms (n=78) |
| PERF-109 101-char name reject p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:register_long_name} p(95)<150 | p(95)=9.3 ms (n=78) |
| PERF-110 missing-field reject p95 < 150 ms (smoke) | PASSED | http_req_duration{ep:register_missing} p(95)<150 | p(95)=9.7 ms (n=78) |
| PERF-111 registration error rate < 1 % (smoke) | FAILED | http_req_failed{kind:auth} rate<0.01 | rate=9.59 % (68 failed of 709 requests) |
| PERF-112 registration p95 < 2500 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-113 registration p99 < 4000 ms (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-114 registration error rate < 1 % (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-115 registrations >= 2 per second (load) | SKIPPED | not evaluated in profile 'smoke' (runs in: load) | not evaluated in profile 'smoke' (runs in: load) |
| PERF-116 parallel duplicate registrations: 1 success, 0 server errors | FAILED | checks{perf:PERF-116} rate>0.99 | rate=0.00 % (0 pass / 17 fail) |
| PERF-117 no server errors from concurrent duplicate registrations | FAILED | server_errors{ep:register_race} count<1 | count=68 |
| PERF-118 JSON-body registration succeeds under load | PASSED | checks{perf:PERF-118} rate>0.99 | rate=100.00 % (78 pass / 0 fail) |
| PERF-119 JSON-body registration p95 < 1000 ms (smoke) | PASSED | http_req_duration{ep:register_json} p(95)<1000 | p(95)=227.1 ms (n=78) |
| PERF-120 registration p50 <= 20x validation-reject p50 (bcrypt cost) | FAILED | med(http_req_duration{ep:register}) <= 20 x med(http_req_duration{ep:register_missing}) | 146.7 ms vs 5.4 ms (ratio 27.23) |
